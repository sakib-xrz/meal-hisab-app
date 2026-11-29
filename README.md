# Meal Hisab

A React Native app for running a shared mess (a group of people who share housing and meals). It tracks how many meals each member eats and how much each member spends on bazaar (groceries), so the mess can work out its meal rate and who owes what.

**Status: in progress.** Sign-up, mess setup, members, meals and bazaar work end to end. Other expenses, payments and monthly closing are not built yet.

The API lives in [meal-hisab-backend](https://github.com/sakib-xrz/meal-hisab-backend) (Express, Prisma, PostgreSQL).

## Features

- **Accounts:** sign up and log in with a Bangladeshi phone number and password. The session token is kept in `expo-secure-store`.
- **Mess setup:** create a mess, manage members, and transfer ownership. A member can be added by scanning the QR code on their profile.
- **Meals:** a daily sheet with a stepper per member, saved in one request. Includes meal history and a summary for any date range.
- **Bazaar:** log each market trip with date, buyer, amount and note. Includes a ledger and a summary by buyer and by date.
- **Roles:** owners and managers can edit; members can only view.

## Stack

- Expo SDK 54, React Native 0.81, Expo Router (file-based routes)
- TanStack Query for server state
- React Hook Form with Zod validation
- Uniwind (Tailwind CSS v4) for styling, `@gorhom/bottom-sheet` for sheets
- `expo-camera` for QR scanning

## Run locally

1. Start the backend from [meal-hisab-backend](https://github.com/sakib-xrz/meal-hisab-backend).
2. Install dependencies:

   ```bash
   npm install
   ```

3. Point the app at the API in a `.env` file. If you leave it out, the app uses your dev machine's address on port 8000.

   ```bash
   EXPO_PUBLIC_API_URL=http://<your-ip>:8000
   ```

4. Start Expo and open the app in Expo Go or an emulator:

   ```bash
   npx expo start
   ```

## Project structure

```
app/
  (auth)/          login and register
  (onboarding)/    create a mess
  (app)/(tabs)/    home, meals, bazaar, members, settings
  (app)/meals/     meal detail, history, summary
  (app)/bazaar/    add entry, entry detail, summary
  (app)/members/   add member, member detail
components/ui/     shared UI (cards, sheets, steppers, QR scanner)
lib/api/           API client, config and types
lib/queries/       TanStack Query hooks per feature
```
