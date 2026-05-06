from app.services.department import (
    get_all_departments,
    get_department_by_id,
    create_department,
    update_department,
    delete_department,
)
from app.services.position import (
    get_all_positions,
    get_position_by_id,
    create_position,
    update_position,
    delete_position,
)
from app.services.employee import (
    get_all_employees,
    get_employee_by_id,
    create_employee,
    update_employee,
    delete_employee,
)
from app.services.hr_manager import (
    get_all_hr_managers,
    get_hr_manager_by_id,
    create_hr_manager,
    update_hr_manager,
    delete_hr_manager,
)
from app.services.task_category import (
    get_all_task_categories,
    get_task_category_by_id,
    create_task_category,
    update_task_category,
    delete_task_category,
)
from app.services.onboarding_task import (
    get_all_onboarding_tasks,
    get_onboarding_task_by_id,
    create_onboarding_task,
    update_onboarding_task,
    delete_onboarding_task,
)
from app.services.employee_task import (
    get_employee_tasks,
    assign_task_to_employee,
    update_employee_task,
    delete_employee_task,
)
from app.services.document import (
    get_all_documents,
    get_document_by_id,
    create_document,
    update_document,
    delete_document,
)
from app.services.employee_document import (
    get_employee_documents,
    assign_document_to_employee,
    update_employee_document,
    delete_employee_document,
)
from app.services.reminder import (
    get_all_reminders,
    get_reminder_by_id,
    create_reminder,
    update_reminder,
    delete_reminder,
)
from app.services.user import (
    get_all_users,
    get_user_by_id,
    get_user_by_username,
    create_user,
    update_user,
    delete_user,
)
from app.services.course import (
    get_all_courses,
    get_course_by_id,
    create_course,
    update_course,
    delete_course,
    create_topic,
    update_topic,
    delete_topic,
    add_video_to_topic,
    delete_topic_video,
)
from app.services.onboarding_plan import (
    get_all_plans,
    get_plan_by_id,
    create_plan,
    update_plan,
    delete_plan,
    apply_plan_to_employee,
)
from app.services.employee_course import (
    assign_course,
    get_employee_courses,
    complete_topic,
    check_course_completion,
    unassign_course,
)