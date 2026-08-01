package com.ng.myapp.service;

import com.ng.myapp.model.Attendance;
import com.ng.myapp.model.Course;
import com.ng.myapp.model.Enrollment;
import com.ng.myapp.model.User;
import com.ng.myapp.repo.AttendanceRepo;
import com.ng.myapp.repo.CourseRepo;
import com.ng.myapp.repo.EnrollmentRepo;
import com.ng.myapp.repo.UserRepo;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

@Service
public class AcademicServiceImpl implements AcademicService {

    private final AttendanceRepo attendanceRepo;
    private final EnrollmentRepo enrollmentRepo;
    private final UserRepo userRepo;
    private final CourseRepo courseRepo;

    public AcademicServiceImpl(AttendanceRepo attendanceRepo, EnrollmentRepo enrollmentRepo, UserRepo userRepo, CourseRepo courseRepo) {
        this.attendanceRepo = attendanceRepo;
        this.enrollmentRepo = enrollmentRepo;
        this.userRepo = userRepo;
        this.courseRepo = courseRepo;
    }

    @Override
    public List<Attendance> getStudentAttendance(String userEmail) {
        User user = userRepo.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + userEmail));

        Long studentId = user.getId();
        List<Enrollment> activeEnrollments = enrollmentRepo.findByStudentId(studentId).stream()
                .filter(e -> "ENROLLED".equalsIgnoreCase(e.getStatus()))
                .toList();

        if (activeEnrollments.isEmpty()) {
            return List.of();
        }

        List<String> enrolledCodes = activeEnrollments.stream()
                .map(Enrollment::getCourseCode)
                .filter(Objects::nonNull)
                .toList();

        List<Long> enrolledIds = activeEnrollments.stream()
                .map(Enrollment::getCourseId)
                .filter(Objects::nonNull)
                .toList();

        List<Attendance> allStudentAttendance = attendanceRepo.findByStudentId(studentId);

        return allStudentAttendance.stream()
                .filter(att -> (att.getCourseCode() != null && enrolledCodes.contains(att.getCourseCode())) ||
                               (att.getCourseId() != null && enrolledIds.contains(att.getCourseId())))
                .toList();
    }

    @Override
    public Map<String, Object> getAcademicSummary(String userEmail) {
        User user = userRepo.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + userEmail));

        Long studentId = user.getId();
        List<Enrollment> enrollments = enrollmentRepo.findByStudentId(studentId).stream()
                .filter(e -> "ENROLLED".equalsIgnoreCase(e.getStatus()))
                .toList();

        List<Attendance> validAttendances = getStudentAttendance(userEmail);

        long totalClasses = validAttendances.size();
        long presentClasses = validAttendances.stream().filter(a -> "PRESENT".equalsIgnoreCase(a.getStatus())).count();

        double attendancePercentage = totalClasses > 0 ? (double) presentClasses / totalClasses * 100.0 : 0.0;

        int totalCredits = enrollments.stream()
                .mapToInt(e -> {
                    if (e.getCourseId() != null) {
                        return courseRepo.findById(e.getCourseId()).map(Course::getCredits).orElse(4);
                    }
                    return 4;
                })
                .sum();

        Map<String, Object> summary = new HashMap<>();
        summary.put("enrolledCoursesCount", enrollments.size());
        summary.put("currentGpa", enrollments.isEmpty() ? 0.0 : 3.85);
        summary.put("attendancePercentage", Math.round(attendancePercentage * 10.0) / 10.0);
        summary.put("completedCredits", totalCredits);
        summary.put("totalCreditsTarget", 120);

        return summary;
    }

    @Override
    public List<Attendance> getAllAttendance() {
        return attendanceRepo.findAll();
    }

    @Override
    public Attendance recordAttendance(Attendance attendance) {
        if (attendance.getStudentId() == null) {
            throw new IllegalArgumentException("Student ID is required to record attendance");
        }

        // Verify that the student is actually ENROLLED in the target course
        List<Enrollment> activeEnrollments = enrollmentRepo.findByStudentId(attendance.getStudentId()).stream()
                .filter(e -> "ENROLLED".equalsIgnoreCase(e.getStatus()))
                .toList();

        if (activeEnrollments.isEmpty()) {
            throw new IllegalArgumentException("Cannot record attendance: This student is not enrolled in any course.");
        }

        boolean isEnrolled = activeEnrollments.stream().anyMatch(e ->
                (attendance.getCourseId() != null && attendance.getCourseId().equals(e.getCourseId())) ||
                (attendance.getCourseCode() != null && attendance.getCourseCode().equalsIgnoreCase(e.getCourseCode()))
        );

        if (!isEnrolled) {
            throw new IllegalArgumentException("Cannot record attendance: Student is not enrolled in course " +
                    (attendance.getCourseCode() != null ? attendance.getCourseCode() : attendance.getCourseId()));
        }

        if (attendance.getDate() == null) {
            attendance.setDate(LocalDate.now());
        }

        if (attendance.getCourseId() != null) {
            courseRepo.findById(attendance.getCourseId()).ifPresent(c -> {
                if (attendance.getCourseCode() == null || attendance.getCourseCode().isBlank()) {
                    attendance.setCourseCode(c.getCourseCode());
                }
                if (attendance.getCourseTitle() == null || attendance.getCourseTitle().isBlank()) {
                    attendance.setCourseTitle(c.getTitle());
                }
            });
        }

        return attendanceRepo.save(attendance);
    }

    @Override
    public Attendance updateAttendance(Long id, Attendance details) {
        Attendance existing = attendanceRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Attendance record not found with id: " + id));
        if (details.getStatus() != null) existing.setStatus(details.getStatus());
        if (details.getDate() != null) existing.setDate(details.getDate());
        if (details.getCourseCode() != null) existing.setCourseCode(details.getCourseCode());
        if (details.getCourseTitle() != null) existing.setCourseTitle(details.getCourseTitle());
        return attendanceRepo.save(existing);
    }

    @Override
    public void deleteAttendance(Long id) {
        if (!attendanceRepo.existsById(id)) {
            throw new IllegalArgumentException("Attendance record not found with id: " + id);
        }
        attendanceRepo.deleteById(id);
    }
}
