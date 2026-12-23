
import json
import os

DATA_FILE = "employees.json"


def load_employees():
    """Load employee records from the JSON file."""
    if os.path.exists(DATA_FILE):
        try:
            with open(DATA_FILE, "r") as file:
                data = json.load(file)
                return data if isinstance(data, list) else []
        except (json.JSONDecodeError, OSError):
            print("Warning: Could not read employee data. Starting fresh.")
    return []


employees = load_employees()


def save_employees():
    """Save employee records permanently."""
    try:
        with open(DATA_FILE, "w") as file:
            json.dump(employees, file, indent=4)
    except OSError:
        print("Error: Unable to save employee records.")


def find_employee(employee_id):
    for employee in employees:
        if employee["id"] == employee_id:
            return employee
    return None


def add_employee():
    print("\n--- Add Employee ---")

    employee_id = input("Enter Employee ID: ").strip()

    if not employee_id:
        print("Employee ID cannot be empty.")
        return

    if find_employee(employee_id):
        print("Employee ID already exists!")
        return

    name = input("Enter Name: ").strip()
    department = input("Enter Department: ").strip()

    if not name or not department:
        print("Name and department cannot be empty.")
        return

    try:
        salary = float(input("Enter Salary: "))

        if salary < 0:
            print("Salary cannot be negative.")
            return

    except ValueError:
        print("Invalid salary! Please enter a number.")
        return

    employee = {
        "id": employee_id,
        "name": name,
        "department": department,
        "salary": salary
    }

    employees.append(employee)
    save_employees()

    print("Employee added successfully!")


def update_employee():
    print("\n--- Update Employee ---")

    employee_id = input("Enter Employee ID: ").strip()
    employee = find_employee(employee_id)

    if not employee:
        print("Employee not found!")
        return

    print("Leave a field blank to keep its current value.")

    name = input(f"Enter new name [{employee['name']}]: ").strip()
    department = input(
        f"Enter new department [{employee['department']}]: "
    ).strip()
    salary_input = input(
        f"Enter new salary [{employee['salary']}]: "
    ).strip()

    if name:
        employee["name"] = name

    if department:
        employee["department"] = department

    if salary_input:
        try:
            salary = float(salary_input)

            if salary < 0:
                print("Salary cannot be negative.")
                return

            employee["salary"] = salary

        except ValueError:
            print("Invalid salary! Update cancelled.")
            return

    save_employees()
    print("Employee updated successfully!")


def delete_employee():
    print("\n--- Delete Employee ---")

    employee_id = input("Enter Employee ID: ").strip()
    employee = find_employee(employee_id)

    if not employee:
        print("Employee not found!")
        return

    confirmation = input(
        f"Delete {employee['name']}? (yes/no): "
    ).strip().lower()

    if confirmation == "yes":
        employees.remove(employee)
        save_employees()
        print("Employee deleted successfully!")
    else:
        print("Deletion cancelled.")


def search_employee():
    print("\n--- Search Employee ---")

    keyword = input("Enter Employee ID or Name: ").strip().lower()

    if not keyword:
        print("Search input cannot be empty.")
        return

    results = [
        employee for employee in employees
        if keyword == employee["id"].lower()
        or keyword in employee["name"].lower()
    ]

    if results:
        display_employees(results)
    else:
        print("No matching employees found.")


def display_employees(records):
    if not records:
        print("No employee records available.")
        return

    print("\n" + "-" * 75)
    print(f"{'ID':<12} {'NAME':<20} {'DEPARTMENT':<20} {'SALARY':>12}")
    print("-" * 75)

    for employee in records:
        print(
            f"{employee['id']:<12} "
            f"{employee['name']:<20} "
            f"{employee['department']:<20} "
            f"{employee['salary']:>12.2f}"
        )

    print("-" * 75)


def list_employees():
    print("\n--- All Employees ---")

    if not employees:
        print("No employees found.")
        return

    display_employees(employees)


def highest_salary():
    print("\n--- Highest Salary ---")

    if not employees:
        print("No employee records available.")
        return

    highest = max(employee["salary"] for employee in employees)

    top_employees = [
        employee for employee in employees
        if employee["salary"] == highest
    ]

    print(f"Highest Salary: {highest:.2f}")
    display_employees(top_employees)


def average_salary():
    print("\n--- Average Salary ---")

    if not employees:
        print("No employee records available.")
        return

    average = sum(
        employee["salary"] for employee in employees
    ) / len(employees)

    print(f"Average Salary: {average:.2f}")


def filter_department():
    print("\n--- Department Filter ---")

    department = input("Enter Department Name: ").strip().lower()

    if not department:
        print("Department cannot be empty.")
        return

    results = [
        employee for employee in employees
        if employee["department"].lower() == department
    ]

    if results:
        display_employees(results)
    else:
        print("No employees found in this department.")


def display_menu():
    print("\n========== EMPLOYEE MANAGEMENT SYSTEM ==========")
    print("1. Add Employee")
    print("2. Update Employee")
    print("3. Delete Employee")
    print("4. Search Employee")
    print("5. List All Employees")
    print("6. Find Highest Salary")
    print("7. Calculate Average Salary")
    print("8. Filter by Department")
    print("9. Exit")
    print("=" * 50)


def main():
    actions = {
        "1": add_employee,
        "2": update_employee,
        "3": delete_employee,
        "4": search_employee,
        "5": list_employees,
        "6": highest_salary,
        "7": average_salary,
        "8": filter_department
    }

    print("\nWelcome to Employee Management System!")

    while True:
        display_menu()

        choice = input("Enter your choice (1-9): ").strip()

        if choice == "9":
            print("Thank you for using Employee Management System!")
            break

        action = actions.get(choice)

        if action:
            try:
                action()
            except (KeyError, TypeError) as error:
                print(f"An unexpected data error occurred: {error}")
        else:
            print("Invalid choice! Please enter a number between 1 and 9.")


if __name__ == "__main__":
    main()
