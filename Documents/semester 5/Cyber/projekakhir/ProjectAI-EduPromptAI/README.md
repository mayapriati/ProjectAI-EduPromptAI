# EduPrompt AI

Platform AI untuk membantu guru membuat prompt pendidikan dan materi pembelajaran dengan mudah.

## Fitur Utama

- 🎯 **Template Library**: Koleksi template prompt pendidikan dalam berbagai kategori
- ✨ **AI-Powered Generation**: Generate dan enhance prompt menggunakan OpenAI API
- 📚 **Kategori Lengkap**: RPP, Materi Pembelajaran, Penilaian, Asesmen, dll
- 💾 **My Prompts**: Simpan dan kelola prompt yang telah dibuat
- 🔐 **Authentication**: Login dengan email/password atau Google OAuth
- 🎨 **Modern UI**: Interface yang clean dan user-friendly menggunakan TailwindCSS dan shadcn/ui

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS + shadcn/ui
- **Database**: Prisma ORM (SQLite untuk development, PostgreSQL untuk production)
- **Authentication**: NextAuth.js
- **AI Integration**: OpenAI API
- **Form Handling**: React Hook Form + Zod

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Environment Variables

Buat file `.env` di root directory berdasarkan `.env.example`:

```env
# Database
DATABASE_URL="file:./dev.db"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here-generate-with-openssl-rand-base64-32"

# NextAuth Providers
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# OpenAI API
OPENAI_API_KEY="your-openai-api-key"
```

**Generate NEXTAUTH_SECRET:**
```bash
openssl rand -base64 32
```

### 3. Setup Database

```bash
# Generate Prisma Client
npm run db:generate

# Push schema to database
npm run db:push

# Seed database with initial data
npm run db:seed
```

### 4. Run Development Server

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.

## Default Admin Account

Setelah seeding database, kamu bisa login dengan:

- **Email**: admin@example.com
- **Password**: admin123

## Project Structure

```
eduprompt-ai/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (auth)/            # Authentication pages
│   │   ├── (dashboard)/       # Dashboard pages
│   │   ├── api/               # API routes
│   │   └── layout.tsx
│   ├── components/
│   │   ├── ui/                # shadcn/ui components
│   │   └── layouts/           # Layout components
│   ├── lib/
│   │   ├── db/                # Prisma client
│   │   ├── auth/              # Auth utilities
│   │   └── utils/
│   ├── services/              # Business logic
│   ├── types/                 # TypeScript types
│   └── constants/             # Constants
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.ts                # Seed script
└── public/
```

## API Routes

- `GET /api/categories` - Get all categories
- `GET /api/templates` - Get templates (with optional filters)
- `GET /api/templates/[id]` - Get template by ID
- `POST /api/prompts/generate` - Generate a prompt
- `GET /api/prompts` - Get user's generated prompts
- `POST /api/prompts/[id]/favorite` - Toggle favorite
- `DELETE /api/prompts` - Delete a prompt

## Kategori Template

1. **Rencana Pembelajaran (RPP)**
2. **Materi Pembelajaran**
3. **Penilaian**
4. **Asesmen**
5. **Diferensiasi**
6. **Feedback & Refleksi**
7. **Engagement**
8. **Administrative**

## Development Commands

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run db:generate  # Generate Prisma Client
npm run db:push      # Push schema to database
npm run db:migrate   # Create migration
npm run db:seed      # Seed database
npm run db:studio    # Open Prisma Studio
```

## Production Deployment

1. Update `DATABASE_URL` untuk PostgreSQL
2. Set semua environment variables di platform hosting (Vercel, Railway, dll)
3. Run migrations: `npm run db:migrate`
4. Deploy: `npm run build && npm run start`

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

MIT License

