import { isDemoMode } from '../config/env';
import { buildDemoRecommendations } from '../data/demoData';
import { apiClient, simulateDemoDelay } from './api';

export const recommendationService = {
  async getRecommendations({ productId, destinationWarehouseId, requiredQuantity, transferId }) {
    if (isDemoMode()) {
      await simulateDemoDelay(220);
      return buildDemoRecommendations({ productId, destinationWarehouseId, requiredQuantity });
    }

    const { data } = await apiClient.get('/recommendations', {
      params: { productId, destinationId: destinationWarehouseId, quantity: requiredQuantity, transferId },
    });
    return { ...data, isDemo: false };
  },

  async computeRecommendations(payload) {
    if (isDemoMode()) {
      await simulateDemoDelay(260);
      return buildDemoRecommendations(payload);
    }

    const { data } = await apiClient.post('/recommendations/compute', payload);
    return { ...data, isDemo: false };
  },
};
