/**
 * Statistics API Service
 * Aggregates data from multiple endpoints to provide dashboard statistics
 */

import apiClient from './client';
import * as instancesApi from './instances';
import * as chatsApi from './chats';
import * as groupsApi from './groups';
import type { Instance } from '@/types/instance';

export interface DashboardStats {
  totalInstances: number;
  connectedInstances: number;
  disconnectedInstances: number;
  totalChats: number;
  totalGroups: number;
  totalUnreadMessages: number;
  instancesByStatus: {
    open: number;
    close: number;
  };
}

/**
 * Get comprehensive dashboard statistics
 * Aggregates data from multiple API endpoints
 */
export const getDashboardStats = async (): Promise<DashboardStats> => {
  try {
    // Fetch all instances
    const instances = await instancesApi.fetchInstances();

    // Count instances by status
    const connectedInstances = instances.filter((inst) => inst.connected).length;
    const disconnectedInstances = instances.filter((inst) => !inst.connected).length;

    // Aggregate stats from all connected instances
    let totalChats = 0;
    let totalGroups = 0;
    let totalUnreadMessages = 0;

    // Process each connected instance to get chats and groups
    const statsPromises = instances
      .filter((inst) => inst.connected && inst.apikey)
      .map(async (inst: Instance) => {
        try {
          const [chats, groups] = await Promise.all([
            chatsApi.fetchChats(inst.apikey!).catch(() => []),
            groupsApi.fetchAllGroups(inst.apikey!).catch(() => []),
          ]);

          const unreadCount = chats.reduce(
            (sum, chat) => sum + (chat.unreadCount || 0),
            0
          );

          return {
            chats: chats.length,
            groups: groups.length,
            unread: unreadCount,
          };
        } catch (error) {
          console.error(`Error fetching stats for instance ${inst.instanceName}:`, error);
          return { chats: 0, groups: 0, unread: 0 };
        }
      });

    const instanceStats = await Promise.all(statsPromises);

    // Sum up all stats
    instanceStats.forEach((stat) => {
      totalChats += stat.chats;
      totalGroups += stat.groups;
      totalUnreadMessages += stat.unread;
    });

    return {
      totalInstances: instances.length,
      connectedInstances,
      disconnectedInstances,
      totalChats,
      totalGroups,
      totalUnreadMessages,
      instancesByStatus: {
        open: connectedInstances,
        close: disconnectedInstances,
      },
    };
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    throw error;
  }
};

/**
 * Get instance-specific statistics
 */
export const getInstanceStats = async (
  instanceToken: string
): Promise<{
  chats: number;
  groups: number;
  unreadMessages: number;
}> => {
  try {
    const [chats, groups] = await Promise.all([
      chatsApi.fetchChats(instanceToken),
      groupsApi.fetchAllGroups(instanceToken),
    ]);

    const unreadMessages = chats.reduce(
      (sum, chat) => sum + (chat.unreadCount || 0),
      0
    );

    return {
      chats: chats.length,
      groups: groups.length,
      unreadMessages,
    };
  } catch (error) {
    console.error('Error fetching instance stats:', error);
    throw error;
  }
};

export default {
  getDashboardStats,
  getInstanceStats,
};
