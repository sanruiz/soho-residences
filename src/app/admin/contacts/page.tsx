import { redirect } from "next/navigation";
import { list } from "@vercel/blob";
import Link from "next/link";

// Token secreto para acceder a la página
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || "soho-admin-2025";
const CONTACTS_FOLDER = "contacts";

interface Contact {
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

async function getContacts(): Promise<Contact[]> {
  try {
    const allContacts: Contact[] = [];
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
              const contactData = (await response.json()) as Contact;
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

    // Ordenar por fecha de envío (más recientes primero)
    allContacts.sort(
      (a, b) =>
        new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
    );

    return allContacts;
  } catch {
    return [];
  }
}

export default async function AdminContactsPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  
  // Validate token
  if (token !== ADMIN_TOKEN) {
    redirect("/");
  }
  
  const contacts = await getContacts();
  
  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Contact Submissions
            </h1>
            <p className="text-gray-600 mt-1">
              {contacts.length} total contacts
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href={`/api/contacts/download?token=${token}`}
              className="px-4 py-2 bg-front-door-navy text-white rounded-lg hover:bg-opacity-90 transition-colors"
            >
              Download CSV
            </Link>
            <Link
              href="/"
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
            >
              Back to Site
            </Link>
          </div>
        </div>

        {/* Table */}
        {contacts.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-gray-500 text-lg">No contacts yet</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Phone
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Soho Member
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Bedrooms
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Agent
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Source
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {contacts.map((contact, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(contact.submittedAt).toLocaleDateString(
                          "en-US",
                          {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          }
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {contact.fullName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <a
                          href={`mailto:${contact.email}`}
                          className="text-blue-600 hover:underline"
                        >
                          {contact.email}
                        </a>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <a
                          href={`tel:${contact.phoneNumber}`}
                          className="text-blue-600 hover:underline"
                        >
                          {contact.phoneNumber}
                        </a>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <span
                          className={`px-2 py-1 rounded-full text-xs ${
                            contact.isSohoMember === "Yes"
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {contact.isSohoMember}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {contact.bedrooms}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {contact.isRealEstateAgent}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {contact.howDidYouHear}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
