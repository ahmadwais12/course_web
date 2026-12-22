# Task: Build a Fully Customizable ID Card Designer & Management System for Pouyan Education ERP

Act as a senior UI/UX designer, software architect, and full-stack developer.

I want you to implement a complete, professional, dynamic, and fully customizable ID Card Designer inside my existing Pouyan Education ERP.

**MOST IMPORTANT REQUIREMENT:**

The system must have a beautiful, professional ID card design by default. However, the default design must NOT be fixed or hardcoded.

Users must be able to customize the entire card through the UI, including its layout, dimensions, colors, backgrounds, fonts, logos, photographs, information fields, positions, sizes, visibility, and front/back designs.

Users should be able to create their own card designs without writing code.

# 1. Default Card Design

First, implement the professional default design discussed below.

Use the following standard:

- Card width: 85.60 mm.
- Card height: 53.98 mm.
- Aspect ratio: 1.586:1.
- Digital design reference: 1011 × 638 px.
- Print resolution: 300 DPI.
- Rounded corners: 3–4 mm.
- Safe margins: 4–5 mm.
- Print bleed: 3 mm.

Default color palette:

- Primary Blue: #1769D2
- Dark Navy: #102B50
- White: #FFFFFF
- Light Background: #F3F7FC
- Text: #172B4D

Default typography: Inter, with Dari and Pashto font support.

The default front design should include:

- Organization logo and name.
- Card category.
- Profile photograph.
- Full name.
- Unique ID number.
- Designation or role.
- Department or academic section.
- Branch or campus.
- QR code.
- Active/Inactive status.

The default back design should include:

- Organization logo and name.
- Phone number.
- Email.
- Address.
- Emergency contact where applicable.
- Joining or registration date.
- Employment or enrollment type.
- Issue date.
- Expiry date.
- Authorized signature.
- QR verification instructions.
- Return-if-found message.

This is the initial default design. Every element must be customizable through the UI.

# 2. Full Visual Card Designer

Build a professional visual editor similar to a simplified Canva or Figma experience.

The designer must allow users to visually control the entire card.

Implement the following editor structure:

### A. Main Editor Layout

- Left sidebar: Elements, fields, templates, layers and assets.
- Center workspace: Live card design canvas.
- Right sidebar: Properties and styling controls.
- Top toolbar: Save, undo, redo, preview, duplicate, reset, front/back switch and export.

### B. Drag-and-Drop Layout Editor

Users must be able to:

- Drag elements anywhere on the card.
- Move elements using mouse or touch.
- Resize elements.
- Rotate elements where appropriate.
- Align elements.
- Distribute elements evenly.
- Change element positions.
- Bring elements forward or send them backward.
- Duplicate elements.
- Delete elements.
- Lock and unlock elements.
- Group and ungroup elements.
- Control layers and stacking order.

Provide alignment guides, snapping, grid support and safe-margin indicators.

### C. Editable Card Elements

Every card element must have its own configurable properties.

For example:

**Text elements:**
- Text content.
- Dynamic data binding.
- Font family.
- Font size.
- Font weight.
- Text color.
- Alignment.
- Line height.
- Letter spacing.
- Rotation.
- Position.
- Width and height.

**Image elements:**
- Upload image.
- Select organization logo.
- Select employee/student photograph.
- Change image dimensions.
- Change border radius.
- Add borders.
- Change image fitting.
- Position and alignment.

**Shape elements:**
- Rectangle.
- Rounded rectangle.
- Circle.
- Line.
- Custom decorative shapes.
- Background patterns.
- Gradients.
- Borders.
- Shadows.
- Opacity.

**QR elements:**
- QR code generation.
- QR size.
- QR position.
- QR background.
- QR foreground color.
- Verification URL configuration.

**Other elements:**
- Status badges.
- Icons.
- Signature images.
- Dates.
- Custom text.
- Dynamic database fields.

# 3. Fully Customizable Information Fields

This is extremely important.

Users must control exactly which information appears on the front and back of each card.

For example, on an employee card:

- Full name.
- Employee ID.
- Father name.
- Phone number.
- Email.
- Designation.
- Department.
- Branch.
- Employment type.
- Joining date.
- Expiry date.
- Status.

Users must be able to:

1. Add any available database field.
2. Remove fields.
3. Hide or show fields.
4. Change field labels.
5. Change field positions.
6. Change field order.
7. Change font size and color.
8. Change alignment.
9. Add custom static text.
10. Add custom fields where supported.
11. Bind fields to existing database records.

For example, a user should be able to remove the department field, move the employee ID above the name, increase the name font size, and place the phone number on the back.

All changes must be immediately reflected in the live preview.

Never require code changes for these operations.

# 4. Front and Back Customization

The front and back must have independent editing workspaces.

Users should be able to:

- Design the front separately.
- Design the back separately.
- Add and remove elements on either side.
- Use different backgrounds.
- Use different colors.
- Change layouts independently.
- Preview both sides together.
- Switch between front and back.
- Copy elements between sides.

Saving the front design must not overwrite the back design.

# 5. Multiple Templates and Layouts

Create several professional predefined templates.

Examples:

- Modern Corporate.
- Professional Blue.
- Minimal White.
- Premium Dark.
- Academic Classic.
- Modern Gradient.
- Compact Information Layout.

Users must be able to select a template and customize it.

Allow users to:

- Create new templates.
- Edit existing templates.
- Duplicate templates.
- Rename templates.
- Delete custom templates.
- Set a template as default.
- Restore the original default template.
- Save customized templates for future use.

A template must be reusable across multiple employees, teachers, students, institutes, academies and courses.

# 6. Different Card Categories

Support the following card categories:

### Employee Card
- Employee photograph.
- Employee ID.
- Full name.
- Designation.
- Department.
- Branch.
- Employment type.
- Joining date.
- Status.

### Teacher Card
- Teacher photograph.
- Teacher ID.
- Full name.
- Specialization.
- Department.
- Branch.
- Joining date.
- Status.

### Student Card
- Student photograph.
- Student ID.
- Full name.
- Father name where appropriate.
- Class or grade.
- Academic year.
- Branch.
- Guardian information where appropriate.

### Institute / Academy Card
- Organization logo.
- Organization name.
- Registration number.
- Organization type.
- Branch.
- Address.
- Contact information.
- Registration date.
- Status.

### Course Card
- Course title.
- Course code.
- Enrollment number.
- Student name.
- Instructor.
- Start date.
- End date.
- Institution.
- Enrollment status.

Each category must support its own available dynamic fields and templates.

# 7. Dynamic Card Data Binding

Do not hardcode information inside templates.

Create a dynamic data-binding system that connects card elements with existing database records.

For example:

- Employee Name → employee.full_name
- Employee ID → employee.employee_code
- Department → employee.department.name
- Designation → employee.designation.title
- Photograph → employee.photo
- Branch → employee.branch.name

Use the actual field names and relationships discovered in the existing project.

When a user selects an employee, student, teacher, or organization, automatically populate the card.

The visual template should remain unchanged while the displayed data changes according to the selected record.

# 8. Card Dimensions and Customization

CR80 should be the default physical size.

However, provide dimension settings in the UI.

Users should be able to:

- Select CR80.
- Select other supported standard sizes.
- Set custom width and height.
- Change orientation when supported.
- Configure margins and bleed.

Maintain the selected aspect ratio and prevent accidental distortion.

Changing dimensions must update the canvas and print output correctly.

# 9. Save and Template Management

All designs must be persistent.

Implement:

- Save design.
- Save as new template.
- Auto-save.
- Save front and back independently.
- Duplicate design.
- Edit saved design.
- Delete design.
- Set default design.
- Restore default design.
- Template version history where practical.

When users reopen the designer, their previously saved designs must load correctly.

Do not lose design settings when refreshing the page.

# 10. QR Code and Verification

Every generated card must have a unique verification QR code.

The QR code should open a secure verification page.

Display only appropriate public information:

- Cardholder name.
- Card number.
- Organization.
- Card category.
- Photograph if permitted.
- Card status.
- Expiration date.

Never expose sensitive information.

Allow QR code configuration through the designer UI.

# 11. Printing and Export

Implement actual print-ready output.

Required:

- Export front as PDF.
- Export back as PDF.
- Export both sides.
- Print individual cards.
- Bulk printing.
- Multiple cards on A4 paper.
- Double-sided printing.
- Accurate physical dimensions.
- 300 DPI image quality.
- Correct margins and bleed.
- Proper front/back alignment.
- Print preview.

The exported PDF must use the same design and information shown in the editor.

Do not use screenshots as the final PDF output.

# 12. Technical Architecture

Before implementation:

1. Inspect the entire existing project architecture.
2. Identify the frontend framework and styling system.
3. Inspect existing employee, teacher, student, organization, academy and course data models.
4. Identify existing database relationships.
5. Inspect existing authentication and authorization.
6. Reuse existing UI components and design conventions.
7. Identify the best existing location for this feature.

Build reusable components and a centralized rendering engine.

Separate:

- Designer interface.
- Canvas rendering.
- Element management.
- Dynamic data binding.
- Template management.
- Design persistence.
- QR generation.
- PDF generation.
- Printing.
- Card issuance management.

Store designs as structured, versioned configuration data rather than hardcoding layouts in individual components.

Ensure saved designs can be rendered consistently in the browser and in exported PDFs.

Do not create duplicate employee or student records.

Do not introduce another framework or replace existing architecture.

# 13. User Experience Requirements

The editor must be intuitive enough that a non-technical administrator can use it.

Implement:

- Live preview.
- Undo and redo.
- Clear selection indicators.
- Contextual property panels.
- Drag-and-drop interactions.
- Responsive editor interface.
- Helpful tooltips.
- Confirmation before deleting templates.
- Loading and saving indicators.
- Validation messages.
- RTL and LTR support.

Do not overcrowd the interface.

Make it look like a premium commercial ERP product.

# 14. Final Implementation Workflow

Follow this order:

**Phase 1:** Inspect existing project architecture and database.

**Phase 2:** Build the default professional employee card with front and back.

**Phase 3:** Build the visual drag-and-drop editor.

**Phase 4:** Implement dynamic information fields and database binding.

**Phase 5:** Implement template creation, editing, duplication and management.

**Phase 6:** Implement saving, persistence and restoration.

**Phase 7:** Implement teacher, student, institute, academy and course card categories.

**Phase 8:** Implement QR verification and card management.

**Phase 9:** Implement PDF export and professional printing.

**Phase 10:** Test all functionality.

# FINAL AND MOST IMPORTANT INSTRUCTION

I do not want a fixed ID card design where users can only change a few colors or text values.

I want a FULLY CUSTOMIZABLE VISUAL ID CARD DESIGNER.

The default design must be professionally designed and ready to use immediately.

But users must be able to completely redesign it through the UI:

- Change the entire layout.
- Move every element.
- Resize every element.
- Add new elements.
- Remove elements.
- Change information fields.
- Change the order of information.
- Change fonts and colors.
- Change backgrounds and shapes.
- Change front and back independently.
- Create and save unlimited custom templates.
- Reuse saved templates for different card categories.

Think of a simplified Canva-style editor integrated into an enterprise ERP.

**The design must be data-driven, reusable, persistent, and fully editable through the UI.**

Implement the actual working feature, not just a static visual demonstration. Preserve all existing project functionality.