package com.ng.myapp.repo;

import com.ng.myapp.model.Notice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NoticeRepo extends JpaRepository<Notice, Long> {
    List<Notice> findAllByOrderByPinnedDescPostedDateDesc();
    List<Notice> findByCategoryOrderByPostedDateDesc(String category);
}
