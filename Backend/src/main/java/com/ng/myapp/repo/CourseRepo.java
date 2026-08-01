package com.ng.myapp.repo;

import com.ng.myapp.model.Course;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CourseRepo extends JpaRepository<Course, Long> {
    List<Course> findByDepartment(String department);

    boolean existsByCourseCode(String courseCode);
}
