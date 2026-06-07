import { ARIMAEngine } from '../../lib/forecasting/arima-engine';

describe('ARIMA Engine', () => {
  // Simple linear trend
  const simpleData = [
    { month: '2023-01', total_quantity: 10 },
    { month: '2023-02', total_quantity: 20 },
    { month: '2023-03', total_quantity: 30 },
    { month: '2023-04', total_quantity: 40 },
    { month: '2023-05', total_quantity: 50 },
  ];

  describe('Initialization and Configuration', () => {
    it('should throw error for insufficient data', async () => {
      const shortData = [
        { month: '2023-01', total_quantity: 10 },
        { month: '2023-02', total_quantity: 20 },
      ];
      await expect(ARIMAEngine.forecast(shortData, 'p1', 'Product 1', 3)).rejects.toThrow('Minimal 4 bulan');
    });
  });

  describe('Forecasting', () => {
    it('should generate forecast properly', async () => {
      const result = await ARIMAEngine.forecast(simpleData, 'p1', 'Product 1', 3);
      
      expect(result.product_id).toBe('p1');
      expect(result.product_name).toBe('Product 1');
      expect(result.historical).toHaveLength(5);
      expect(result.forecasted).toHaveLength(3);
      expect(result.confidence_intervals).toHaveLength(3);
    });

    it('should evaluate metrics and trend properly', async () => {
      const result = await ARIMAEngine.forecast(simpleData, 'p1', 'Product 1', 3);
      
      expect(result.trend).toBe('increasing');
      expect(result.metrics.mae).toBeDefined();
      expect(result.metrics.rmse).toBeDefined();
      expect(result.metrics.mape).toBeDefined();
    });
  });
});
