import { POST } from '@/app/api/webhooks/liqpay/route';
import { verifyLiqPaySignature } from '@/lib/liqpay';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/liqpay', () => ({
  verifyLiqPaySignature: jest.fn(),
}));

jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: {
      update: jest.fn(),
    },
  },
}));

describe('LiqPay Webhook API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return 400 if data or signature is missing', async () => {
    const formData = new FormData();
    const req = new Request('http://localhost/api/webhooks/liqpay', {
      method: 'POST',
      body: formData,
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it('should return 403 if signature is invalid', async () => {
    (verifyLiqPaySignature as jest.Mock).mockReturnValue(false);

    const formData = new FormData();
    formData.append('data', 'some_data');
    formData.append('signature', 'invalid_sig');

    const req = new Request('http://localhost/api/webhooks/liqpay', {
      method: 'POST',
      body: formData,
    });

    const res = await POST(req);
    expect(res.status).toBe(403);
  });
});
