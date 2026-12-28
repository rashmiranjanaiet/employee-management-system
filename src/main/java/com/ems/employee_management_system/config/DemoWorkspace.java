package com.ems.employee_management_system.config;

import static com.ems.employee_management_system.config.WorkTime.WORK_ZONE;

import com.ems.employee_management_system.model.Department;
import com.ems.employee_management_system.model.Employee;
import com.ems.employee_management_system.model.EmployeeStatus;
import com.ems.employee_management_system.model.User;
import com.ems.employee_management_system.repository.DepartmentRepository;
import com.ems.employee_management_system.repository.EmployeeRepository;
import com.ems.employee_management_system.repository.RoleRepository;
import com.ems.employee_management_system.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.datasource.embedded.EmbeddedDatabaseBuilder;
import org.springframework.jdbc.datasource.embedded.EmbeddedDatabaseType;
import org.springframework.security.crypto.password.PasswordEncoder;

import javax.sql.DataSource;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/** Self-contained demo. Even an existing MySQL environment must never receive sample rows. */
@Configuration
@Profile("demo")
public class DemoWorkspace {

    @Bean
    DataSource demoDatabase() {
        return new EmbeddedDatabaseBuilder().setType(EmbeddedDatabaseType.H2)
                .generateUniqueName(true).build();
    }

    @Bean
    @Order(2)
    CommandLineRunner sampleTeam(DepartmentRepository departments, EmployeeRepository employees,
                                 UserRepository users, RoleRepository roles, PasswordEncoder encoder,
                                 @Value("${app.admin-password}") String password) {
        return args -> {
            var teams = List.of("Engineering", "Design", "Marketing", "Operations", "People");
            var titles = List.of("Software Engineer", "Product Designer", "Brand Strategist",
                    "Operations Analyst", "HR Specialist");
            var savedTeams = teams.stream()
                    .map(name -> departments.save(Department.builder().name(name).build())).toList();

            String[] names = {
                "Ira Das", "Nikhil Jain", "Dev Anand", "Tara Roy", "Ishaan Nair", "Lina Singh",
                "Sara Khan", "Kavya Rao", "Yash Joshi", "Arjun Varma", "Neil Shah", "Sana Bose",
                "Aarav Rao", "Aisha Menon", "Anil Pillai", "Jaya Sen", "Vihaan Kapoor", "Meera Iyer",
                "Rohan Das", "Aditi Ghosh", "Aditya Malik", "Riya Paul", "Samir Dey", "Anika Joshi",
                "Zoya Khan", "Vikram Rao", "Diya Nair", "Kabir Mehta", "Isha Patel", "Arjun Sen",
                "Priya Shah", "Arnav Bose", "Avni Sharma", "Rohan Gupta", "Mira Kapoor", "Aarav Mehta"
            };
            int[] teamOrder = {0, 1, 0, 3, 2, 1, 0, 4, 2, 0, 1, 3};
            int[] monthlyHires = {2, 3, 1, 2, 4, 2, 3, 2, 5, 3, 6, 3};
            var today = LocalDate.now(WORK_ZONE);
            int index = 0;
            for (int month = 0; month < monthlyHires.length; month++) {
                var start = today.withDayOfMonth(1).minusMonths(monthlyHires.length - 1 - month);
                for (int hire = 0; hire < monthlyHires[month]; hire++, index++) {
                    int team = teamOrder[index % teamOrder.length];
                    String[] name = names[index].split(" ");
                    String email = names[index].toLowerCase(Locale.ROOT).replace(' ', '.') + "@example.com";
                    var date = start.plusDays(hire * 4L);
                    var person = Employee.builder().firstName(name[0]).lastName(name[1]).email(email)
                            .department(savedTeams.get(team)).jobTitle(titles.get(team))
                            .status(index == 4 || index == 9 ? EmployeeStatus.INACTIVE : EmployeeStatus.ACTIVE)
                            .hireDate(date.isAfter(today) ? today : date)
                            .salary(BigDecimal.valueOf(45000 + (index * 7350L) % 60000));
                    if (index == 3) {
                        person.user(users.findByUsername("admin").orElseThrow()).jobTitle("Operations Lead");
                    } else if (index == 0 || index == 2 || index == 7) {
                        String login = index == 0 ? "manager" : index == 2 ? "employee" : "hr";
                        var role = roles.findByName("ROLE_" + login.toUpperCase(Locale.ROOT)).orElseThrow();
                        person.user(users.save(User.builder().username(login.equals("hr") ? "people" : login).email(email)
                                .password(encoder.encode(password)).roles(Set.of(role)).build()));
                        if (index == 0) person.jobTitle("Engineering Manager");
                    } else if (team == 0 && index % 3 == 0) {
                        person.jobTitle("Platform Engineer");
                    }
                    employees.save(person.build());
                }
            }
        };
    }
}
