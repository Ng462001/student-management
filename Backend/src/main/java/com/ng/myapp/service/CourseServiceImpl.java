package com.ng.myapp.service;

import com.ng.myapp.model.Course;
import com.ng.myapp.model.Enrollment;
import com.ng.myapp.model.User;
import com.ng.myapp.repo.CourseRepo;
import com.ng.myapp.repo.EnrollmentRepo;
import com.ng.myapp.repo.UserRepo;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class CourseServiceImpl implements CourseService {

    private final CourseRepo courseRepo;
    private final EnrollmentRepo enrollmentRepo;
    private final UserRepo userRepo;

    public CourseServiceImpl(CourseRepo courseRepo, EnrollmentRepo enrollmentRepo, UserRepo userRepo) {
        this.courseRepo = courseRepo;
        this.enrollmentRepo = enrollmentRepo;
        this.userRepo = userRepo;
    }

    @Override
    public List<Course> getAllCourses() {
        List<Course> courses = courseRepo.findAll();
        for (Course course : courses) {
            long count = enrollmentRepo.findByCourseId(course.getId()).stream()
                    .filter(e -> "ENROLLED".equalsIgnoreCase(e.getStatus()))
                    .count();
            course.setEnrolledCount((int) count);
        }
        return courses;
    }

    @Override
    public Course getCourseById(Long id) {
        Course course = courseRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Course not found with id: " + id));
        long count = enrollmentRepo.findByCourseId(course.getId()).stream()
                .filter(e -> "ENROLLED".equalsIgnoreCase(e.getStatus()))
                .count();
        course.setEnrolledCount((int) count);
        return course;
    }

    @Override
    public Course createCourse(Course course) {
        if (course.getEnrolledCount() == null) {
            course.setEnrolledCount(0);
        }
        return courseRepo.save(course);
    }

    @Override
    public Course updateCourse(Long id, Course courseDetails) {
        Course existing = getCourseById(id);
        existing.setCourseCode(courseDetails.getCourseCode());
        existing.setTitle(courseDetails.getTitle());
        existing.setDescription(courseDetails.getDescription());
        existing.setDepartment(courseDetails.getDepartment());
        existing.setCredits(courseDetails.getCredits());
        existing.setInstructorName(courseDetails.getInstructorName());
        existing.setCapacity(courseDetails.getCapacity());
        existing.setSchedule(courseDetails.getSchedule());
        existing.setRoom(courseDetails.getRoom());
        return courseRepo.save(existing);
    }

    @Override
    public void deleteCourse(Long id) {
        if (!courseRepo.existsById(id)) {
            throw new IllegalArgumentException("Course not found with id: " + id);
        }
        courseRepo.deleteById(id);
    }

    @Override
    public Enrollment enrollInCourse(Long courseId, String userEmail) {
        User user = userRepo.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + userEmail));

        if ("ADMIN".equalsIgnoreCase(user.getRole())) {
            throw new IllegalArgumentException("Administrators cannot enroll in courses. Admin accounts are for management only.");
        }

        if ("INACTIVE".equalsIgnoreCase(user.getStatus())) {
            throw new IllegalArgumentException("Inactive users cannot enroll in courses. Your account status is INACTIVE. Please contact an admin.");
        }

        Course course = getCourseById(courseId);

        if (enrollmentRepo.existsByStudentIdAndCourseIdAndStatus(user.getId(), course.getId(), "ENROLLED")) {
            throw new IllegalArgumentException("Already enrolled in this course");
        }

        long activeEnrollments = enrollmentRepo.findByCourseId(course.getId()).stream()
                .filter(e -> "ENROLLED".equalsIgnoreCase(e.getStatus()))
                .count();

        if (course.getCapacity() != null && activeEnrollments >= course.getCapacity()) {
            throw new IllegalArgumentException("Course capacity reached");
        }

        Enrollment enrollment = new Enrollment();
        enrollment.setStudentId(user.getId());
        enrollment.setStudentEmail(user.getEmail());
        enrollment.setStudentName(user.getName());
        enrollment.setCourseId(course.getId());
        enrollment.setCourseCode(course.getCourseCode());
        enrollment.setCourseTitle(course.getTitle());
        enrollment.setEnrollmentDate(LocalDate.now());
        enrollment.setStatus("ENROLLED");
        enrollment.setGrade("A");

        Enrollment saved = enrollmentRepo.save(enrollment);

        course.setEnrolledCount((int) (activeEnrollments + 1));
        courseRepo.save(course);

        return saved;
    }

    @Override
    public String dropCourse(Long courseId, String userEmail) {
        User user = userRepo.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + userEmail));

        Enrollment enrollment = enrollmentRepo.findByStudentIdAndCourseId(user.getId(), courseId)
                .orElseThrow(() -> new IllegalArgumentException("Active enrollment not found for this course"));

        if (!"ENROLLED".equalsIgnoreCase(enrollment.getStatus())) {
            throw new IllegalArgumentException("Active enrollment not found");
        }

        enrollment.setStatus("DROPPED");
        enrollmentRepo.save(enrollment);

        Course course = getCourseById(courseId);
        long activeCount = enrollmentRepo.findByCourseId(course.getId()).stream()
                .filter(e -> "ENROLLED".equalsIgnoreCase(e.getStatus()))
                .count();
        course.setEnrolledCount((int) activeCount);
        courseRepo.save(course);

        return "Successfully dropped course";
    }

    @Override
    public List<Enrollment> getStudentEnrollments(String userEmail) {
        User user = userRepo.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + userEmail));
        return enrollmentRepo.findByStudentId(user.getId());
    }

    @Override
    public List<Enrollment> getEnrollmentsByStudentId(Long studentId) {
        return enrollmentRepo.findByStudentId(studentId);
    }
}
