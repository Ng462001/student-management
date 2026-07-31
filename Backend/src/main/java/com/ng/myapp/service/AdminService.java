package com.ng.myapp.service;

import com.ng.myapp.model.User;

import java.util.List;

public interface AdminService {

    User createAdmin(User user);

    User getUserById(Long id);

    User updateUser(Long id, User user);

    String deleteUser(Long id);

    List<User> getAllUsers();

}
