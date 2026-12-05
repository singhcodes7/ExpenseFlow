import { z } from "zod";

const MIN_YEAR = 2000;

function latestAllowedDate(): string {
    return new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export const entryDateSchema = z
    .string()
    .optional()
    .nullable()
    .refine((value) => !value || !Number.isNaN(Date.parse(value)), {
        message: "Invalid date",
    })
    .refine(
        (value) => {
            if (!value || Number.isNaN(Date.parse(value))) return true;
            return new Date(value).getUTCFullYear() >= MIN_YEAR;
        },
        { message: "Date is too far in the past" }
    )
    .refine(
        (value) => {
            if (!value || Number.isNaN(Date.parse(value))) return true;
            return new Date(value).toISOString().slice(0, 10) <= latestAllowedDate();
        },
        { message: "Date cannot be in the future" }
    );