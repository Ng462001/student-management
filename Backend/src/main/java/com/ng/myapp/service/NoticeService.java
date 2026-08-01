package com.ng.myapp.service;

import com.ng.myapp.model.Notice;

import java.util.List;

public interface NoticeService {
    List<Notice> getAllNotices();
    Notice createNotice(Notice notice);
    Notice updateNotice(Long id, Notice notice);
    Notice togglePin(Long id);
    void deleteNotice(Long id);
}
