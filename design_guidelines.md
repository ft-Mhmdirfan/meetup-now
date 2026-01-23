# Real-World Group Meetup App - Design Guidelines

## Brand Identity

**Purpose**: Enable spontaneous IRL connections by matching nearby people into small groups for casual meetups.

**Aesthetic Direction**: BOLD/STRIKING - High energy, immediate, action-oriented. This app breaks social barriers, so the design must feel confident and inviting, not timid. Think vibrant accents, clear CTAs, generous whitespace, and motion that creates urgency without stress.

**Memorable Element**: The giant "I'm Free Now" button - it's the heart of the experience. Make it impossible to miss, satisfying to tap, and visually distinct (pulsing glow when active).

## Navigation Architecture

**Root Navigation**: Tab Bar (3 tabs)
- **Home** - Main matching interface with "I'm Free" action
- **Meetups** - Active and past group meetups
- **Profile** - User settings and preferences

**Authentication**: Required (SSO)
- Apple Sign-In (iOS primary)
- Google Sign-In (Android/cross-platform)
- Mock auth flow with local state persistence

## Screen-by-Screen Specifications

### 1. Home Screen
**Purpose**: Initiate matching with one tap

**Layout**:
- Transparent header, no title
- Right button: Settings icon
- Scrollable content (top inset: headerHeight + Spacing.xl, bottom inset: tabBarHeight + Spacing.xl)
- Floating "I'm Free Now" button at vertical center

**Components**:
- Hero text: "Ready to meet people nearby?"
- Large circular CTA button (200x200pt minimum)
- Status card showing: nearby active users count, estimated match time
- Recent meetup highlights (horizontal scroll, 3 cards max)

**States**:
- Idle: Button available, hero text visible
- Searching: Button shows animated spinner, text changes to "Finding your group..."
- Matched: Navigate to Meetup Detail screen

### 2. Meetups Screen
**Purpose**: View active and completed meetups

**Layout**:
- Default header with title "My Meetups"
- Segmented control: "Active" / "Past"
- Scrollable list (top inset: Spacing.xl, bottom inset: tabBarHeight + Spacing.xl)

**Components**:
- Meetup cards with: group size, location name, time until meetup, member avatars
- Active meetups show "Join Chat" and "I'm Here" buttons
- Empty state illustration when no meetups (both segments)

### 3. Meetup Detail Screen (Modal)
**Purpose**: Chat with group, see location, confirm arrival

**Layout**:
- Custom header: Group name, time remaining, close button
- Three sections (scrollable):
  1. Location card (map preview, address, "Get Directions" button)
  2. Group members (avatar grid, check-in status indicators)
  3. Chat interface (text input at bottom, messages above)
- Bottom safe area: insets.bottom + Spacing.xl

**Components**:
- Map snapshot (static image with pin)
- Member status badges (green checkmark when arrived)
- Chat bubbles (sender on right, others on left)
- Floating "I'm Here" button (only shows when near location)

### 4. Profile Screen
**Purpose**: Manage account and preferences

**Layout**:
- Transparent header with title "Profile"
- Scrollable form (top inset: headerHeight + Spacing.xl, bottom inset: tabBarHeight + Spacing.xl)

**Components**:
- Avatar (editable, circular 80pt)
- Display name field
- Preferences section: notification toggles, radius distance slider
- Settings: Privacy policy, Terms, Account (nested)
- Log out button (bottom, destructive style)
- Account deletion (nested under Settings > Account, double confirmation)

### 5. Login Screen (Stack-only, pre-auth)
**Purpose**: Authenticate new users

**Layout**:
- No header
- Centered vertical layout
- Top inset: insets.top + 60pt, bottom inset: insets.bottom + 40pt

**Components**:
- App icon (120pt)
- Tagline: "Meet real people, right now"
- SSO buttons: Apple Sign-In (primary), Google Sign-In (secondary)
- Footer links: Privacy Policy, Terms of Service

## Color Palette

**Primary**: #FF6B35 (vibrant coral-orange - energetic, friendly)
**Primary Dark**: #E55A28 (pressed state)
**Background**: #FAFAFA (soft off-white)
**Surface**: #FFFFFF (cards, modals)
**Surface Elevated**: #FFFFFF with shadow
**Text Primary**: #1A1A1A
**Text Secondary**: #6B6B6B
**Success**: #00C853 (check-in confirmations)
**Border**: #E0E0E0

## Typography

**Font**: Nunito (Google Font) - Friendly, rounded, approachable
**Fallback**: System sans-serif for chat/body text

**Type Scale**:
- Hero: Nunito Bold, 32pt
- Title: Nunito Bold, 24pt
- Headline: Nunito SemiBold, 18pt
- Body: System Regular, 16pt
- Caption: System Regular, 14pt
- Button: Nunito Bold, 16pt

## Visual Design

- Primary button: background Primary, text white, height 56pt, borderRadius 28pt, subtle shadow on float
- Floating button shadow: shadowOffset (0, 2), shadowOpacity 0.10, shadowRadius 2
- Cards: borderRadius 16pt, background Surface, border 1pt Border
- Avatar: borderRadius 50% (circular)
- Pressed state: reduce opacity to 0.7, scale to 0.98
- Use Feather icons from @expo/vector-icons

## Assets to Generate

1. **icon.png** - App icon: Circular design with two overlapping circles (representing people connecting), vibrant coral-orange on white
   - WHERE USED: Device home screen

2. **splash-icon.png** - Simplified icon for splash screen
   - WHERE USED: App launch screen

3. **empty-meetups.png** - Illustration of three people chatting at a cafe table, warm colors
   - WHERE USED: Meetups screen when Active tab is empty

4. **empty-history.png** - Illustration of calendar with checkmarks, subtle grayscale
   - WHERE USED: Meetups screen when Past tab is empty

5. **avatar-default-1.png** - Circular avatar with abstract geometric pattern (coral/teal)
   - WHERE USED: User profile placeholder

6. **avatar-default-2.png** - Circular avatar with abstract geometric pattern (purple/yellow)
   - WHERE USED: User profile placeholder option

7. **welcome-hero.png** - Illustration of diverse group of 4 people meeting outdoors, friendly and inclusive
   - WHERE USED: Login screen above tagline