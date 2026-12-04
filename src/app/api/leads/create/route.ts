import { NextResponse } from "next/server";
import { submitWebsiteLead } from "@/lib/api";
import { validatePhoneNumber } from "@/data/countriesData";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      name,
      phone,
      email,
      city,
      property_id,
      interest,
      budget,
      budget_tier,
      investment_purpose,
      planning_timeline,
      source = "PROPERTY_INQUIRY",
      form_type,
      message,
      notes,
      skipEmail = true,
    } = body;

    if (!name || !phone) {
      return NextResponse.json(
        { success: false, error: "Name and phone are required" },
        { status: 400 }
      );
    }

    const phoneValidation = validatePhoneNumber(phone);
    if (!phoneValidation.isValid) {
      return NextResponse.json(
        { success: false, error: phoneValidation.errorMessageEn || "Invalid phone number provided" },
        { status: 400 }
      );
    }

    const resolvedSource = source || "PROPERTY_INQUIRY";
    const resolvedFormType =
      form_type ||
      (resolvedSource === "EOI_FORM"
        ? "EOI Landing Page Form"
        : "Brochure Download / Lead Capture");

    const result = await submitWebsiteLead({
      name: name.trim(),
      phone: phoneValidation.formattedInternational || phone.trim(),
      email: email?.trim() || undefined,
      city,
      property_id,
      interest:
        interest ||
        (property_id
          ? `Project: ${property_id}`
          : resolvedSource === "EOI_FORM"
          ? "EOI Landing Page Registration"
          : "General Property Inquiry"),
      budget: budget_tier || budget,
      budget_tier: budget_tier || budget,
      investment_purpose,
      planning_timeline,
      source: resolvedSource,
      form_type: resolvedFormType,
      message,
      notes,
      skipEmail: Boolean(skipEmail),
    });

    return NextResponse.json({ success: true, data: result });
  } catch (error: any) {
    console.error("Error creating lead in /api/leads/create:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to create lead" },
      { status: 500 }
    );
  }
}
