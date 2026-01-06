"use server";

import { put } from "@vercel/blob";

interface ContactFormData {
  isSohoMember: string;
  fullName: string;
  phoneNumber: string;
  email: string;
  bedrooms: string;
  isRealEstateAgent: string;
  howDidYouHear: string;
  submittedAt: string;
}

// Prefijo para organizar los contactos en una carpeta
const CONTACTS_FOLDER = "contacts";

// Genera un ID único para cada contacto basado en timestamp
function generateContactId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export async function submitContactForm(formData: FormData) {
  try {
    const contactId = generateContactId();
    const submittedAt = new Date().toISOString();

    const data: ContactFormData = {
      isSohoMember: (formData.get("member") as string) || "No",
      fullName: (formData.get("fullName") as string) || "",
      phoneNumber: (formData.get("phoneNumber") as string) || "",
      email: (formData.get("email") as string) || "",
      bedrooms: (formData.get("bedrooms") as string) || "2",
      isRealEstateAgent: (formData.get("agent") as string) || "No",
      howDidYouHear: (formData.get("howDidYouHear") as string) || "Soho House",
      submittedAt,
    };

    // Validate required fields
    if (!data.fullName || !data.email || !data.phoneNumber) {
      return { success: false, error: "Please fill in all required fields" };
    }

    // Crear un archivo JSON único para este contacto
    // Siguiendo la best practice de Vercel: "Treat blobs as immutable"
    // Esto elimina completamente la race condition
    const contactData = {
      id: contactId,
      ...data,
    };

    // Guardar como archivo JSON individual en la carpeta contacts/
    // El timestamp en el nombre asegura orden cronológico al listar
    await put(
      `${CONTACTS_FOLDER}/${contactId}.json`,
      JSON.stringify(contactData, null, 2),
      {
        access: "public",
        contentType: "application/json",
      }
    );

    console.log(`Contact saved successfully: ${contactId}`);
    return { success: true };
  } catch (error) {
    console.error("Error saving contact:", error);
    return { success: false, error: "Something went wrong. Please try again." };
  }
}
