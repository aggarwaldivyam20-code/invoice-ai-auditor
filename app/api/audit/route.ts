import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import pdfParse from 'pdf-parse';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function extractTextFromPdf(buffer: Buffer): Promise<string> {
  const parsed = await pdfParse(buffer);
  const rawText = parsed.text?.trim() ?? '';

  if (rawText.length > 50) {
    return rawText;
  }

  const base64Pdf = buffer.toString('base64');
  const ocrResponse = await openai.responses.create({
    model: 'gpt-4.1-mini',
    input: [
      {
        role: 'user',
        content: [
          {
            type: 'input_text',
            text: 'Perform OCR on this invoice PDF and return the full extracted text only.'
          },
          {
            type: 'input_file',
            filename: 'invoice.pdf',
            file_data: `data:application/pdf;base64,${base64Pdf}`
          }
        ]
      }
    ]
  });

  return ocrResponse.output_text.trim();
}

export async function POST(request: Request) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ error: 'OPENAI_API_KEY is not configured.' }, { status: 500 });
    }

    const formData = await request.formData();
    const file = formData.get('invoice');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No invoice PDF uploaded.' }, { status: 400 });
    }

    if (file.type !== 'application/pdf') {
      return NextResponse.json({ error: 'Only PDF files are supported.' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const ocrText = await extractTextFromPdf(buffer);

    const extraction = await openai.responses.create({
      model: 'gpt-4.1-mini',
      input: [
        {
          role: 'system',
          content: [
            {
              type: 'input_text',
              text: 'Extract invoice fields from OCR text. Return valid JSON only with keys: vendorName, invoiceNumber, invoiceDate, totalAmount.'
            }
          ]
        },
        {
          role: 'user',
          content: [{ type: 'input_text', text: ocrText }]
        }
      ]
    });

    const parsed = JSON.parse(extraction.output_text);

    return NextResponse.json({
      data: {
        vendorName: parsed.vendorName ?? '',
        invoiceNumber: parsed.invoiceNumber ?? '',
        invoiceDate: parsed.invoiceDate ?? '',
        totalAmount: parsed.totalAmount ?? ''
      }
    });
  } catch (error) {
    console.error('Audit API error:', error);
    return NextResponse.json({ error: 'Failed to process invoice.' }, { status: 500 });
  }
}
