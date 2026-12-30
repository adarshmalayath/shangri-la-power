package com.myslp.customer.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.myslp.customer.entity.User;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

}
