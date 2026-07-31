package com.ng.myapp.service;

import com.ng.myapp.model.User;

public interface UserService {

    User createUser(User user);

    User getProfile(String email);

    User updateProfile(String email, User user);
}
