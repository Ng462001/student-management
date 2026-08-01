package com.ng.myapp.service;

import com.ng.myapp.model.Notice;
import com.ng.myapp.repo.NoticeRepo;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class NoticeServiceImpl implements NoticeService {

    private final NoticeRepo noticeRepo;

    public NoticeServiceImpl(NoticeRepo noticeRepo) {
        this.noticeRepo = noticeRepo;
    }

    @Override
    public List<Notice> getAllNotices() {
        return noticeRepo.findAllByOrderByPinnedDescPostedDateDesc();
    }

    @Override
    public Notice createNotice(Notice notice) {
        if (notice.getPostedDate() == null) {
            notice.setPostedDate(LocalDateTime.now());
        }
        return noticeRepo.save(notice);
    }

    @Override
    public Notice updateNotice(Long id, Notice noticeDetails) {
        Notice existing = noticeRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Notice not found with id: " + id));
        existing.setTitle(noticeDetails.getTitle());
        existing.setContent(noticeDetails.getContent());
        existing.setCategory(noticeDetails.getCategory());
        existing.setTargetAudience(noticeDetails.getTargetAudience());
        existing.setPinned(noticeDetails.isPinned());
        if (noticeDetails.getAuthorName() != null) {
            existing.setAuthorName(noticeDetails.getAuthorName());
        }
        return noticeRepo.save(existing);
    }

    @Override
    public Notice togglePin(Long id) {
        Notice notice = noticeRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Notice not found with id: " + id));
        notice.setPinned(!notice.isPinned());
        return noticeRepo.save(notice);
    }

    @Override
    public void deleteNotice(Long id) {
        if (!noticeRepo.existsById(id)) {
            throw new IllegalArgumentException("Notice not found with id: " + id);
        }
        noticeRepo.deleteById(id);
    }
}
