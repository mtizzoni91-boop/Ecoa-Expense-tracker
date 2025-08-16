# ECOA Expense Tracker

A comprehensive expense tracking application for humanitarian missions and projects.

## Features

### 🔐 Authentication & User Management
- **Auto-login**: Users are automatically logged in without password requirements
- **Role-based access control**: Manager, Observer, and User roles with different permissions
- **Admin functionality**: Managers can create, edit, and manage user accounts
- **User management**: Add, edit, delete users and manage their roles

### 📱 Mobile-First Design
- **Responsive layout**: Optimized for mobile, tablet, and desktop
- **Touch-friendly**: Improved touch targets and mobile navigation
- **Mobile menu**: Quick access to key actions on mobile devices
- **Responsive tables**: Horizontal scrolling for data tables on small screens
- **Mobile-optimized forms**: Better layout and spacing for mobile users

### 🎯 Mission Management
- **Mission creation**: Create new missions with budgets, dates, and countries
- **Mission tracking**: Monitor budget progress and expenses
- **Mission archiving**: Archive completed missions
- **Dust bin**: Soft delete missions with recovery options

### 💰 Expense Tracking
- **Expense creation**: Add expenses with receipts and descriptions
- **Multi-currency support**: Track expenses in local and USD currencies
- **Receipt management**: Upload and view expense receipts
- **Expense filtering**: Filter by date, mission, currency, and user
- **Export functionality**: Export expense data to CSV format

### 📊 Dashboard & Reporting
- **Mission overview**: Visual representation of mission progress
- **Expense summaries**: Track spending across missions
- **Admin dashboard**: Overview of system statistics
- **User statistics**: Monitor user activity and roles

## Technical Features

- **Next.js 14**: Modern React framework with App Router
- **TypeScript**: Full type safety
- **Tailwind CSS**: Utility-first CSS framework
- **Responsive design**: Mobile-first approach
- **Component-based architecture**: Reusable UI components
- **State management**: React hooks and context
- **Local storage**: Persistent user sessions

## Getting Started

1. **Install dependencies**:
   ```bash
   pnpm install
   ```

2. **Run the development server**:
   ```bash
   pnpm dev
   ```

3. **Open your browser** and navigate to `http://localhost:3000`

## User Roles

### Manager
- Full system access
- Create/edit/archive missions
- Manage all users (including passwords)
- View all expenses
- Export data
- System administration

### Observer
- View all missions
- View all expenses
- Create/edit missions
- Manage regular users (no password control)
- Export data
- No user deletion

### User
- Create expenses
- View own expenses
- View assigned missions
- Archive completed missions
- Upload receipts
- Basic reporting

## Mobile Features

- **Responsive navigation**: Collapsible mobile menu
- **Touch-optimized**: 44px minimum touch targets
- **Mobile-first layout**: Optimized for small screens
- **Quick actions**: Easy access to common tasks
- **Responsive tables**: Horizontal scrolling for data
- **Mobile-friendly forms**: Better input handling

## Recent Updates

- ✅ **Mobile optimization**: Full responsive design
- ✅ **Auto-login**: No password required
- ✅ **Admin user management**: Create and manage accounts
- ✅ **Mobile navigation**: Touch-friendly interface
- ✅ **Responsive tables**: Better mobile data viewing
- ✅ **Touch improvements**: Better mobile interaction

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Contributing

This is a private application for ECOA. For questions or support, please contact the development team.
