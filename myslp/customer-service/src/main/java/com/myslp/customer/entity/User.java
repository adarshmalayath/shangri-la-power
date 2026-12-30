package com.myslp.customer.entity;

import jakarta.persistence.*;

import java.math.BigDecimal;

@Entity
@Table(name = "users")
public class User {
    @Id
    private Long id;

    @Column(name = "energy_credit")
    private BigDecimal energyCredit;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public BigDecimal getEnergyCredit() {
        return energyCredit;
    }

    public void setEnergyCredit(BigDecimal energyCredit) {
        this.energyCredit = energyCredit;
    }
}
