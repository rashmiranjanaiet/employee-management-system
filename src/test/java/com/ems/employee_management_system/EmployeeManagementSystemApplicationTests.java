package com.ems.employee_management_system;

import static com.ems.employee_management_system.config.WorkTime.WORK_ZONE;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@ActiveProfiles("demo")
@AutoConfigureMockMvc
class EmployeeManagementSystemApplicationTests {

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;

    private String signIn(String username) throws Exception {
        var response = mvc.perform(post("/api/auth/login").contentType(APPLICATION_JSON)
                        .content(json.writeValueAsBytes(Map.of("username", username, "password", "daymark123"))))
                .andExpect(status().isOk()).andReturn().getResponse();
        return "Bearer " + json.readTree(response.getContentAsByteArray()).get("token").asText();
    }

    @Test
    void dashboardRespectsAccountScope() throws Exception {
        var currentMonth = YearMonth.now(WORK_ZONE);
        mvc.perform(get("/api/dashboard/stats").header("Authorization", signIn("admin")))
                .andExpect(status().isOk()).andExpect(jsonPath("$.totalEmployees").value(36))
                .andExpect(jsonPath("$.activeEmployees").value(34))
                .andExpect(jsonPath("$.totalDepartments").value(5))
                .andExpect(jsonPath("$.monthlyHires.length()").value(12))
                .andExpect(jsonPath("$.monthlyHires[0].month").value(currentMonth.minusMonths(11).toString()))
                .andExpect(jsonPath("$.monthlyHires[0].count").value(2))
                .andExpect(jsonPath("$.monthlyHires[11].month").value(currentMonth.toString()))
                .andExpect(jsonPath("$.monthlyHires[11].count").value(3));
        mvc.perform(get("/api/dashboard/stats").header("Authorization", signIn("manager")))
                .andExpect(status().isOk()).andExpect(jsonPath("$.departmentName").value("Engineering"))
                .andExpect(jsonPath("$.totalEmployees").value(12))
                .andExpect(jsonPath("$.monthlyHires[11].count").value(1));
        mvc.perform(get("/api/dashboard/stats").header("Authorization", signIn("employee")))
                .andExpect(status().isForbidden());
    }

    @Test
    void invalidCredentialsAndSessionsReturnUnauthorized() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(APPLICATION_JSON)
                        .content("{\"username\":\"admin\",\"password\":\"incorrect\"}"))
                .andExpect(status().isUnauthorized());
        mvc.perform(get("/api/dashboard/stats").header("Authorization", "Bearer expired"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void employeeCanRecordOneShift() throws Exception {
        String token = signIn("employee");
        mvc.perform(post("/api/attendance/clock-in").header("Authorization", token))
                .andExpect(status().isOk()).andExpect(jsonPath("$.clockIn").exists());
        mvc.perform(post("/api/attendance/clock-in").header("Authorization", token))
                .andExpect(status().isBadRequest());
        mvc.perform(post("/api/attendance/clock-out").header("Authorization", token))
                .andExpect(status().isOk()).andExpect(jsonPath("$.clockOut").exists());
    }

    @Test
    void managerCanApproveAnEmployeeRequest() throws Exception {
        var day = LocalDate.now(WORK_ZONE).plusDays(3);
        var body = Map.of("leaveType", "CASUAL", "reason", "Family visit", "startDate", day, "endDate", day);
        var result = mvc.perform(post("/api/leaves").header("Authorization", signIn("employee"))
                        .contentType(APPLICATION_JSON).content(json.writeValueAsBytes(body)))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.status").value("PENDING"))
                .andReturn().getResponse();
        long id = json.readTree(result.getContentAsByteArray()).get("id").asLong();
        mvc.perform(put("/api/leaves/{id}/approve", id).header("Authorization", signIn("admin")))
                .andExpect(status().isForbidden());
        mvc.perform(put("/api/leaves/{id}/approve", id).header("Authorization", signIn("manager")))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("APPROVED"));
    }
}
