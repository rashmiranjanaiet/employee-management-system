package com.ems.employee_management_system.service.impl;

import static com.ems.employee_management_system.config.WorkTime.WORK_ZONE;

import com.ems.employee_management_system.dto.DashboardStatsDTO;
import com.ems.employee_management_system.dto.DashboardStatsDTO.MonthCount;
import com.ems.employee_management_system.model.Department;
import com.ems.employee_management_system.model.Employee;
import com.ems.employee_management_system.model.EmployeeStatus;
import com.ems.employee_management_system.repository.DepartmentRepository;
import com.ems.employee_management_system.repository.EmployeeRepository;
import com.ems.employee_management_system.repository.UserRepository;
import com.ems.employee_management_system.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardServiceImpl implements DashboardService {
    private final EmployeeRepository employees;
    private final DepartmentRepository departments;
    private final UserRepository users;

    @Override
    public DashboardStatsDTO getDashboardStats() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        boolean global = auth.getAuthorities().stream().anyMatch(role ->
                role.getAuthority().equals("ROLE_ADMIN") || role.getAuthority().equals("ROLE_HR"));
        if (!global) {
            Department team = users.findByUsername(auth.getName())
                    .flatMap(user -> employees.findByUserId(user.getId()))
                    .map(Employee::getDepartment)
                    .orElseThrow(() -> new AccessDeniedException("No department assigned"));
            Long id = team.getId();
            return DashboardStatsDTO.builder()
                    .departmentId(id).departmentName(team.getName()).totalDepartments(1)
                    .totalEmployees(employees.countByDepartmentId(id))
                    .activeEmployees(employees.countByDepartmentIdAndStatus(id, EmployeeStatus.ACTIVE))
                    .averageSalary(round(employees.getAverageSalaryOfActiveEmployeesByDepartment(id)))
                    .employeesPerDepartment(Map.of())
                    .teamDistribution(counts(employees.getActiveEmployeeCountByJobTitleForDepartment(id)))
                    .monthlyHires(hires(id)).build();
        }

        return DashboardStatsDTO.builder()
                .totalEmployees(employees.count()).activeEmployees(employees.countByStatusActive())
                .totalDepartments(departments.count())
                .averageSalary(round(employees.getAverageSalaryOfActiveEmployees()))
                .employeesPerDepartment(counts(employees.getActiveEmployeeCountByDepartment()))
                .monthlyHires(hires(null)).build();
    }

    private BigDecimal round(BigDecimal salary) {
        return salary == null ? BigDecimal.ZERO : salary.setScale(2, RoundingMode.HALF_UP);
    }

    private Map<String, Long> counts(List<Object[]> rows) {
        Map<String, Long> result = new LinkedHashMap<>();
        for (Object[] row : rows) {
            result.put((String) row[0], (Long) row[1]);
        }
        return result;
    }

    private List<MonthCount> hires(Long department) {
        LocalDate today = LocalDate.now(WORK_ZONE);
        YearMonth first = YearMonth.from(today).minusMonths(11);
        Map<YearMonth, Long> monthly = new LinkedHashMap<>();
        for (int i = 0; i < 12; i++) monthly.put(first.plusMonths(i), 0L);
        for (var row : employees.monthlyHires(first.atDay(1), today, department)) {
            monthly.put(YearMonth.of((int) row[0], (int) row[1]), (Long) row[2]);
        }
        return monthly.entrySet().stream()
                .map(e -> new MonthCount(e.getKey().toString(), e.getValue())).toList();
    }
}
