package com.ng.myapp.repo;

import com.ng.myapp.model.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AttendanceRepo extends JpaRepository<Attendance, Long> {
    List<Attendance> findByStudentId(Long studentId);

    List<Attendance> findByStudentIdAndCourseId(Long studentId, Long courseId);
}
