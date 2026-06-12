import { generateLiqPayDataAndSignature, verifyLiqPaySignature } from '@/lib/liqpay';

describe('LiqPay Domain Logic', () => {
  it('should generate valid data and signature', () => {
    const result = generateLiqPayDataAndSignature('test_order_123', 299, 'Test');
    
    expect(result).toHaveProperty('data');
    expect(result).toHaveProperty('signature');
    expect(typeof result.data).toBe('string');
    expect(typeof result.signature).toBe('string');
  });

  it('should successfully verify its own generated signature', () => {
    const { data, signature } = generateLiqPayDataAndSignature('order_abc', 500, 'Verify Test');
    
    const isValid = verifyLiqPaySignature(data, signature);
    expect(isValid).toBe(true);
  });

  it('should fail verification with invalid signature', () => {
    const { data } = generateLiqPayDataAndSignature('order_abc', 500, 'Verify Test');
    
    const isValid = verifyLiqPaySignature(data, 'invalid_signature_string');
    expect(isValid).toBe(false);
  });
});
