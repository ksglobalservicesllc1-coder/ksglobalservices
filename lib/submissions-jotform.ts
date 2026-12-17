import "server-only";

export async function getFormSubmissions(formId: string) {
  if (!/^\d+$/.test(formId)) {
    throw new Error("Invalid JotForm ID");
  }

  const apiKey = process.env.JOTFORM_API_KEY;
  if (!apiKey) {
    throw new Error("JOTFORM_API_KEY is missing");
  }

  const response = await fetch(
    `https://api.jotform.com/form/${formId}/submissions`,
    {
      headers: {
        APIKEY: apiKey,
      },
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error("Failed to fetch submissions");
  }

  const data = await response.json();
  return Array.isArray(data?.content) ? data.content : [];
}
