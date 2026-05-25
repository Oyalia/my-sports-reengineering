"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.prisma = void 0;
var client_1 = require("@prisma/client");
var adapter_pg_1 = require("@prisma/adapter-pg");
var pg_1 = require("pg");
var globalForPrisma = global;
exports.prisma = globalForPrisma.prisma ||
    new client_1.PrismaClient({
        log: ["query"],
        adapter: new adapter_pg_1.PrismaPg(new pg_1.Pool({ connectionString: process.env.DATABASE_URL })),
    });
if (process.env.NODE_ENV !== "production")
    globalForPrisma.prisma = exports.prisma;
