package com.ng.myapp.service;

import com.ng.myapp.model.Course;
import com.ng.myapp.model.Enrollment;

import java.util.List;

public interface CourseService {
    List<Course> getAllCourses();
    Course getCourseById(Long id);
    Course createCourse(Course course);
    Course updateCourse(Long id, Course courseDetails);
    void deleteCourse(Long id);
    Enrollment enrollInCourse(Long courseId, String userEmail);
    String dropCourse(Long courseId, String userEmail);
    List<Enrollment> getStudentEnrollments(String userEmail);
    List<Enrollment> getEnrollmentsByStudentId(Long studentId);
}
