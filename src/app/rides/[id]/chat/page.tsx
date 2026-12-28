
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Navbar from "../../../../components/Navbar";
import { authClient } from "../../../../lib/auth-client";

type ChatMessage = {
  id: string;
  message: string;
  createdAt: string;
  senderId: string;
  senderName: string;
};

export default function ChatPage() {
  const params = useParams<{ id: string }>();
  const rideId = params.id;

  const { data: session } = authClient.useSession();
  const currentUserId = session?.user?.id;

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const loadMessages = useCallback(async () => {
    try {
      const response = await fetch(`/api/rides/${rideId}/chat`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to load messages.");
      }

      setMessages(data.messages);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [rideId]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  async function handleSendMessage(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const trimmedMessage = message.trim();

    if (!trimmedMessage || sending) return;

    setSending(true);
    setError("");

    try {
      const response = await fetch(`/api/rides/${rideId}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: trimmedMessage,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to send message.");
      }

      setMessages((current) => [...current, data.message]);
      setMessage("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to send message."
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-gray-50 px-4 py-6 sm:px-6">
        <div className="mx-auto flex max-w-3xl flex-col">
          <div className="mb-5">
            <Link
              href="/my-bookings"
              className="text-sm text-blue-600 hover:underline"
            >
              ← Back to My Bookings
            </Link>

            <h1 className="mt-3 text-2xl font-bold text-gray-900">
              Ride Group Chat
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Coordinate with your ride host and approved passengers.
            </p>
          </div>

          <section className="flex min-h-[65vh] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="border-b border-gray-200 px-4 py-4">
              <h2 className="font-semibold text-gray-900">
                Conversation
              </h2>
              <p className="text-xs text-gray-500">
                Only the host and approved passengers can participate.
              </p>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-4">
              {loading ? (
                <p className="py-10 text-center text-sm text-gray-500">
                  Loading messages...
                </p>
              ) : messages.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="font-medium text-gray-700">
                    No messages yet
                  </p>
                  <p className="mt-1 text-sm text-gray-500">
                    Start the conversation with your ride group.
                  </p>
                </div>
              ) : (
                messages.map((item) => {
                  const isOwnMessage =
                    item.senderId === currentUserId;

                  return (
                    <div
                      key={item.id}
                      className={`flex ${
                        isOwnMessage
                          ? "justify-end"
                          : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-3 sm:max-w-[75%] ${
                          isOwnMessage
                            ? "bg-blue-600 text-white"
                            : "bg-gray-100 text-gray-900"
                        }`}
                      >
                        <p
                          className={`mb-1 text-xs font-semibold ${
                            isOwnMessage
                              ? "text-blue-100"
                              : "text-gray-500"
                          }`}
                        >
                          {isOwnMessage ? "You" : item.senderName}
                        </p>

                        <p className="whitespace-pre-wrap break-words text-sm">
                          {item.message}
                        </p>

                        <p
                          className={`mt-2 text-right text-[10px] ${
                            isOwnMessage
                              ? "text-blue-100"
                              : "text-gray-400"
                          }`}
                        >
                          {new Date(item.createdAt).toLocaleString(
                            "en-IN",
                            {
                              dateStyle: "short",
                              timeStyle: "short",
                            }
                          )}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {error && (
              <p className="border-t border-red-100 bg-red-50 px-4 py-2 text-sm text-red-600">
                {error}
              </p>
            )}

            <form
              onSubmit={handleSendMessage}
              className="flex gap-2 border-t border-gray-200 p-3 sm:p-4"
            >
              <input
                type="text"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Write a message..."
                maxLength={2000}
                disabled={sending}
                className="min-w-0 flex-1 rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              <button
                type="submit"
                disabled={sending || !message.trim()}
                className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {sending ? "Sending..." : "Send"}
              </button>
            </form>
          </section>
        </div>
      </main>
    </>
  );
}
