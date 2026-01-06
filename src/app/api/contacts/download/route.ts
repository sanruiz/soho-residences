import { NextRequest, NextResponse } from "next/server";
import { list } from "@vercel/blob";

const ADMIN_TOKEN = process.env.ADMIN_TOKEN || "soho-admin-2025";
const CONTACTS_FOLDER = "contacts";

const CSV_HEADERS = [
  "Submitted At",
  "Full Name",
  "Email",
  "Phone Number",
  "Soho Member",
  "Bedrooms",
  "Real Estate Agent",
  "How Did You Hear",
  "Contact ID",
];

function escapeCSV(value: string): string {
  if (
    value &&
    (value.includes(",") || value.includes('"') || value.includes("\n"))
  ) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value || "";
}

interface ContactData {
  id: string;
  submittedAt: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  isSohoMember: string;
  bedrooms: string;
  isRealEstateAgent: string;
  howDidYouHear: string;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token");

  // Validate token
  if (token !== ADMIN_TOKEN) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Listar todos los archivos JSON de contactos
    const allContacts: ContactData[] = [];
    let cursor: string | undefined;
    let hasMore = true;

    // Paginar a través de todos los blobs
    while (hasMore) {
      const listResult = await list({
        prefix: `${CONTACTS_FOLDER}/`,
        cursor,
      });

      // Obtener el contenido de cada archivo JSON
      for (const blob of listResult.blobs) {
        if (blob.pathname.endsWith(".json")) {
          try {
            const response = await fetch(blob.url);
            if (response.ok) {
              const contactData = (await response.json()) as ContactData;
              allContacts.push(contactData);
            }
          } catch (error) {
            console.error(`Error fetching contact ${blob.pathname}:`, error);
          }
        }
      }

      hasMore = listResult.hasMore;
      cursor = listResult.cursor;
    }

    if (allContacts.length === 0) {
      return NextResponse.json({ error: "No contacts found" }, { status: 404 });
    }

    // Ordenar por fecha de envío (más recientes primero)
    allContacts.sort(
      (a, b) =>
        new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
    );

    // Generar CSV
    const csvRows = [CSV_HEADERS.join(",")];

    for (const contact of allContacts) {
      const row = [
        escapeCSV(contact.submittedAt),
        escapeCSV(contact.fullName),
        escapeCSV(contact.email),
        escapeCSV(contact.phoneNumber),
        escapeCSV(contact.isSohoMember),
        escapeCSV(contact.bedrooms),
        escapeCSV(contact.isRealEstateAgent),
        escapeCSV(contact.howDidYouHear),
        escapeCSV(contact.id),
      ].join(",");
      csvRows.push(row);
    }

    const csvContent = csvRows.join("\n");

    const response = new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="soho-contacts-${
          new Date().toISOString().split("T")[0]
        }.csv"`,
      },
    });

    return response;
  } catch (error) {
    console.error("Error generating contacts CSV:", error);
    return NextResponse.json(
      { error: "Error generating contacts file" },
      { status: 500 }
    );
  }
}
