import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { createCustomer, getCustomers, updateCustomer } from "./db";

const customerFields = z.object({
  name: z.string().trim().min(2, "Informe o nome do cliente.").max(180),
  company: z.string().trim().max(180).nullable(),
  document: z.string().trim().max(32).nullable(),
  phone: z.string().trim().min(8, "Informe um telefone válido.").max(32),
  email: z.union([z.string().trim().email().max(320), z.literal("")]).transform(value => value || null),
  city: z.string().trim().max(120).nullable(),
  vehicle: z.string().trim().max(160).nullable(),
  plate: z.string().trim().max(16).nullable(),
  notes: z.string().trim().max(4000).nullable(),
  status: z.enum(["complete", "pending", "inactive"]),
});

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  customers: router({
    list: protectedProcedure.query(() => getCustomers()),
    create: protectedProcedure.input(customerFields).mutation(async ({ input }) => {
      await createCustomer(input);
      return { success: true } as const;
    }),
    update: protectedProcedure.input(z.object({ id: z.number().int().positive(), customer: customerFields })).mutation(async ({ input }) => {
      const result = await updateCustomer(input.id, input.customer);
      if (!result.updated) throw new TRPCError({ code: "NOT_FOUND", message: "Este cadastro não está mais disponível." });
      return { success: true } as const;
    }),
  }),

  // TODO: add feature routers here, e.g.
  // todo: router({
  //   list: protectedProcedure.query(({ ctx }) =>
  //     db.getUserTodos(ctx.user.id)
  //   ),
  // }),
});

export type AppRouter = typeof appRouter;
