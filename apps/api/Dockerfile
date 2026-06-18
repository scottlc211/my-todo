FROM node:22-bookworm-slim

WORKDIR /app

ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
ENV DATABASE_URL=postgresql://todo_user:todo_password@postgres:5432/my_todo?schema=public

RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json

RUN pnpm install --frozen-lockfile

COPY . .

RUN pnpm --filter @my-todo/api prisma:generate
RUN pnpm build:api

EXPOSE 3000

CMD ["pnpm", "--filter", "@my-todo/api", "start"]
