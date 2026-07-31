package com.ng.myapp.repo;

import com.ng.myapp.model.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CourseRepo extends JpaRepository<Course, Long> {
    List<Course> findByDepartment(String department);
    boolean existsByCourseCode(String courseCode);
}
