import { handleContactPost } from "@/lib/contact-handler";

export async function POST(request: Request): Promise<Response> {
  return handleContactPost(request);
}
