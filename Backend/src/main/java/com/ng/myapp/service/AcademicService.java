package com.ng.myapp.service;

import com.ng.myapp.model.Attendance;

import java.util.List;
import java.util.Map;

public interface AcademicService {
    List<Attendance> getStudentAttendance(String userEmail);
    Map<String, Object> getAcademicSummary(String userEmail);
    List<Attendance> getAllAttendance();
    Attendance recordAttendance(Attendance attendance);
    Attendance updateAttendance(Long id, Attendance attendance);
    void deleteAttendance(Long id);
}
