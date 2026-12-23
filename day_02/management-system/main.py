
import json
from pathlib import Path


DATA_FILE = Path(__file__).parent / "employees.json"


class Employee:
    def __init__(self, emp_id, name, department, salary, email):
        self.emp_id = emp_id
        self.name = name
        self.department = department
        self.salary = salary
        self.email = email

    def to_dict(self):
        return {
            "emp_id": self.emp_id,
            "name": self.name,
            "department": self.department,
            "salary": self.salary,
            "email": self.email
        }


class EmployeeManager:
    def __init__(self):
        self.employees = []
        self.load_data()

    def load_data(self):
        try:
            if DATA_FILE.exists():
                with open(DATA_FILE, "r") as file:
                    data = json.load(file)

                self.employees = [
                    Employee(
                        item["emp_id"],
                        item["name"],
                        item["department"],
                        item["salary"],
                        item["email"]
                    )
                    for item in data
                ]

        except (json.JSONDecodeError, KeyError, TypeError) as error:
            print(f"Error loading employee data: {error}")
            self.employees = []

        except OSError as error:
            print(f"File error: {error}")
            self.employees = []

    def save_data(self):
        try:
            data = [employee.to_dict() for employee in self.employees]
            temp_file = DATA_FILE.with_suffix(".tmp")

            with open(temp_file, "w") as file:
                json.dump(data, file, indent=4)

            temp_file.replace(DATA_FILE)

        except OSError as error:
            print(f"Error saving data: {error}")

    def get_employee(self, emp_id):
        for employee in self.employees:
            if employee.emp_id == emp_id:
                return employee
        return None

    def add_employee(self):
        print("\n--- Add Employee ---")

        try:
            name = input("Enter employee name: ").strip()
            department = input("Enter department: ").strip()
            email = input("Enter email: ").strip()
            salary = float(input("Enter salary: "))

            if not name or not department or not email:
                print("All fields are required.")
                return

            if salary <= 0:
                print("Salary must be greater than zero.")
                return

            if any(emp.email.lower() == email.lower()
                   for emp in self.employees):
                print("An employee with this email already exists.")
                return

            emp_id = max(
                (emp.emp_id for emp in self.employees),
                default=0
            ) + 1

            employee = Employee(
                emp_id, name, department, salary, email
            )

            self.employees.append(employee)
            self.save_data()

            print(f"Employee added successfully! ID: {emp_id}")

        except ValueError:
            print("Invalid salary. Please enter a number.")

    def update_employee(self):
        print("\n--- Update Employee ---")

        try:
            emp_id = int(input("Enter employee ID: "))
            employee = self.get_employee(emp_id)

            if employee is None:
                print("Employee not found.")
                return

            print("Press Enter to keep the existing value.")

            name = input(f"Name ({employee.name}): ").strip()
            department = input(
                f"Department ({employee.department}): "
            ).strip()
            email = input(f"Email ({employee.email}): ").strip()
            salary_input = input(
                f"Salary ({employee.salary}): "
            ).strip()

            new_salary = employee.salary

            if salary_input:
                new_salary = float(salary_input)
                if new_salary <= 0:
                    print("Salary must be greater than zero.")
                    return

            new_email = email if email else employee.email

            if any(
                emp.email.lower() == new_email.lower()
                and emp.emp_id != emp_id
                for emp in self.employees
            ):
                print("Another employee already uses this email.")
                return

            employee.name = name if name else employee.name
            employee.department = (
                department if department else employee.department
            )
            employee.email = new_email
            employee.salary = new_salary

            self.save_data()
            print("Employee updated successfully!")

        except ValueError:
            print("Invalid ID or salary. Please enter valid values.")

    def delete_employee(self):
        print("\n--- Delete Employee ---")

        try:
            emp_id = int(input("Enter employee ID: "))
            employee = self.get_employee(emp_id)

            if employee is None:
                print("Employee not found.")
                return

            confirmation = input(
                f"Delete {employee.name}? (yes/no): "
            ).strip().lower()

            if confirmation == "yes":
                self.employees.remove(employee)
                self.save_data()
                print("Employee deleted successfully!")
            else:
                print("Deletion cancelled.")

        except ValueError:
            print("Please enter a valid employee ID.")

    def search_employee(self):
        print("\n--- Search Employee ---")

        keyword = input(
            "Enter employee ID, name, department or email: "
        ).strip().lower()

        results = [
            emp for emp in self.employees
            if keyword in str(emp.emp_id).lower()
            or keyword in emp.name.lower()
            or keyword in emp.department.lower()
            or keyword in emp.email.lower()
        ]

        self.display_employees(results)

    def filter_employees(self):
        print("\n--- Filter Employees ---")

        department = input(
            "Enter department to filter: "
        ).strip().lower()

        results = [
            emp for emp in self.employees
            if emp.department.lower() == department
        ]

        self.display_employees(results)

    def sort_employees(self):
        print("\n--- Sort Employees ---")
        print("1. Sort by Name")
        print("2. Sort by Salary")
        print("3. Sort by Employee ID")
        print("4. Sort by Department")

        choice = input("Enter choice: ").strip()

        sort_options = {
            "1": ("name", lambda emp: emp.name.lower()),
            "2": ("salary", lambda emp: emp.salary),
            "3": ("ID", lambda emp: emp.emp_id),
            "4": ("department", lambda emp: emp.department.lower())
        }

        if choice not in sort_options:
            print("Invalid sorting choice.")
            return

        order = input("Ascending or Descending? (A/D): ").strip().upper()

        if order not in ("A", "D"):
            print("Invalid sorting order.")
            return

        field_name, sort_key = sort_options[choice]

        sorted_employees = sorted(
            self.employees,
            key=sort_key,
            reverse=(order == "D")
        )

        print(f"\nEmployees sorted by {field_name}:")
        self.display_employees(sorted_employees)

    def show_statistics(self):
        print("\n--- Employee Statistics ---")

        if not self.employees:
            print("No employee records available.")
            return

        salaries = [emp.salary for emp in self.employees]

        print(f"Total employees: {len(self.employees)}")
        print(f"Total payroll: Rs. {sum(salaries):.2f}")
        print(f"Average salary: Rs. {sum(salaries) / len(salaries):.2f}")
        print(f"Highest salary: Rs. {max(salaries):.2f}")
        print(f"Lowest salary: Rs. {min(salaries):.2f}")

        print("\nDepartment-wise Statistics:")

        departments = {}

        for employee in self.employees:
            department = employee.department

            if department not in departments:
                departments[department] = []

            departments[department].append(employee.salary)

        for department, department_salaries in departments.items():
            count = len(department_salaries)
            average = sum(department_salaries) / count

            print(
                f"{department}: {count} employee(s), "
                f"Average salary: Rs. {average:.2f}"
            )

    def display_employees(self, employees=None):
        if employees is None:
            employees = self.employees

        if not employees:
            print("No employee records found.")
            return

        print("\n" + "-" * 90)
        print(
            f"{'ID':<6}{'Name':<20}{'Department':<18}"
            f"{'Salary':<15}{'Email'}"
        )
        print("-" * 90)

        for emp in employees:
            print(
                f"{emp.emp_id:<6}{emp.name:<20}"
                f"{emp.department:<18}{emp.salary:<15.2f}"
                f"{emp.email}"
            )

        print("-" * 90)

    def run(self):
        while True:
            print("\n========== EMPLOYEE MANAGEMENT SYSTEM ==========")
            print("1. Add Employee")
            print("2. Update Employee")
            print("3. Delete Employee")
            print("4. Search Employee")
            print("5. Filter Employees")
            print("6. Sort Employees")
            print("7. Employee Statistics")
            print("8. Display All Employees")
            print("9. Exit")

            choice = input("Enter your choice (1-9): ").strip()

            try:
                if choice == "1":
                    self.add_employee()
                elif choice == "2":
                    self.update_employee()
                elif choice == "3":
                    self.delete_employee()
                elif choice == "4":
                    self.search_employee()
                elif choice == "5":
                    self.filter_employees()
                elif choice == "6":
                    self.sort_employees()
                elif choice == "7":
                    self.show_statistics()
                elif choice == "8":
                    self.display_employees()
                elif choice == "9":
                    print("Thank you for using Employee Management System!")
                    break
                else:
                    print("Invalid choice. Please select 1-9.")

            except Exception as error:
                print(f"An unexpected error occurred: {error}")


if __name__ == "__main__":
    manager = EmployeeManager()
    manager.run()
