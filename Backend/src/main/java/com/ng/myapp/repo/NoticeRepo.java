package com.ng.myapp.repo;

import com.ng.myapp.model.Notice;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NoticeRepo extends JpaRepository<Notice, Long> {
    List<Notice> findAllByOrderByPinnedDescPostedDateDesc();

    List<Notice> findByCategoryOrderByPostedDateDesc(String category);
}
