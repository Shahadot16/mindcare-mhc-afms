# MindCare — Final Diagram Set (black & white)

Every diagram is in `svg/` (vector, for editing or for the report) and in `png/` (3x resolution, ready to insert into Word or a PDF).
The style follows the BranchSync `final_bw` set: black and white only, Arial, a thin page frame and a bold centred title.

| File | Diagram |
|------|---------|
| `dfd_level_0` | DFD Level 0 — Context Diagram |
| `dfd_level_1` | DFD Level 1 — System Overview (8 processes, D1–D8) |
| `dfd_level_2_appointment` | DFD Level 2 — Appointment and Consultation (3.0) |
| `dfd_level_2_wellbeing` | DFD Level 2 — Wellbeing and Risk Screening (4.0) |
| `dfd_level_2_billing_finance` | DFD Level 2 — Billing, Payment and Finance (5.0 + 6.0) |
| `dfd_level_2_admin` | DFD Level 2 — Administration and Master Data (2.0) |
| `mindcare_use_case` | Use Case Diagram |
| `mindcare_class_diagram` | Class Diagram — Domain Model |
| `mindcare_erd_chen` | ERD (Chen notation) |
| `mindcare_sequence` | Sequence Diagram — Appointment to Payment |
| `mindcare_swimlane` | Swimlane Diagram |
| `activity_diagram_appointment_workflow` | Activity — Appointment and Consultation |
| `activity_diagram_user_security` | Activity — Authentication and Session Security |
| `activity_diagram_system_admin` | Activity — System Administration |
| `activity_diagram_wellbeing_risk` | Activity — Wellbeing Check-in and Risk Alert |
| `activity_diagram_video_consultation` | Activity — Video Consultation |
| `activity_diagram_billing_payment` | Activity — Billing and Payment |
| `project_timeline_gantt` | Project Timeline (12 weeks, 5 phases) |

## Regenerating

The diagrams are drawn by small Node scripts in `generator/diagrams/`, one script per diagram.
To change a diagram, edit its script, then run:

```bash
cd docs/diagrams_final/generator
node build.mjs            # rebuild every diagram
node build.mjs gantt      # rebuild only names that contain "gantt"
```

PNG export uses the locally installed Google Chrome (or Edge) in headless mode. No npm packages are needed.
