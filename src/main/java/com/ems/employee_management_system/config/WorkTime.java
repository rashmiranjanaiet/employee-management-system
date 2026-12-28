package com.ems.employee_management_system.config;

import java.time.ZoneId;

/** Use one business calendar without changing the JVM time zone after JDBC starts. */
public final class WorkTime {
    public static final ZoneId WORK_ZONE = ZoneId.of("Asia/Kolkata");

    private WorkTime() {}
}
