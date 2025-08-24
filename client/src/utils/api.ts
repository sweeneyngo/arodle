import type { AxiosRequestConfig, AxiosResponse } from "axios"
import axios, { isAxiosError } from "axios"
import { z } from "zod"

const BASE_URL =
  process.env.NODE_ENV === "production"
    ? "https://your-production-url.com/api"
    : "http://localhost:8443"

interface ApiRequestOptionsNoData<Response> {
  endpoint: string
  method: "GET" | "DELETE"
  schema: z.ZodSchema<Response>
  headers?: Record<string, string>
  config?: AxiosRequestConfig
}

interface ApiRequestOptionsWithData<Response, Request> {
  endpoint: string
  method: "POST" | "PUT"
  schema: z.ZodSchema<Response>
  data: Request
  headers?: Record<string, string>
  config?: AxiosRequestConfig
}

/**
 * Makes a GET or DELETE API request without a request body.
 * @template Response - The expected response type.
 * @param options - Options for GET/DELETE request (no data).
 * @returns A promise that resolves with the response data.
 */
export async function apiRequest<Response>(
  options: ApiRequestOptionsNoData<Response>,
): Promise<Response>

/**
 * Makes a POST or PUT API request with a request body.
 * @template Response - The expected response type.
 * @template Request - The request payload type.
 * @param options - Options for POST/PUT request including data.
 * @returns A promise that resolves with the response data.
 */
export async function apiRequest<Response, Request>(
  options: ApiRequestOptionsWithData<Response, Request>,
): Promise<Response>

/**
 * Makes an API request to the specified endpoint with the given method and data.
 * @param endpoint - The API endpoint to call.
 * @param method - The HTTP method to use (GET, POST, PUT, DELETE).
 * @param schema - A Zod schema to validate the response data.
 * @param data - The data to send with the request (for POST/PUT).
 * @param config - Additional Axios request configuration.
 * @returns A promise that resolves to the response data of type T.
 * @throws An error if the request fails, containing the error message or response data.
 */
export async function apiRequest<Response, Request>(
  options:
    | ApiRequestOptionsNoData<Response>
    | ApiRequestOptionsWithData<Response, Request>,
): Promise<Response> {
  const { endpoint, method, schema, headers, config } = options
  const requestConfig: AxiosRequestConfig = {
    url: `${BASE_URL}/${endpoint}`,
    method,
    headers,
    ...config,
  }
  if (method === "POST" || method === "PUT") {
    requestConfig.data = (
      options as ApiRequestOptionsWithData<Response, Request>
    ).data
  }

  try {
    const response: AxiosResponse<Response> = await axios(requestConfig)
    return schema.parse(response.data)
  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      console.error("Validation error:", error.errors)
      throw new Error("Invalid response format")
    }

    if (isAxiosError(error)) {
      throw error.response?.data || error.message
    }

    throw new Error("An unknown error occurred")
  }
}
