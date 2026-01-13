/**
 * Groups API Service
 * Handles all Evolution GO group-related API calls
 */

import apiClient from './client';

export interface Group {
  id: string;
  subject: string;
  creation: number;
  owner?: string;
  desc?: string;
  participants: Array<{
    id: string;
    admin?: boolean;
  }>;
  participantsCount: number;
}

export interface GroupsResponse {
  message: string;
  data: Group[];
}

/**
 * Fetch all groups for an instance
 * GET /group/fetchAllGroups
 * Requires instance token in apikey header
 */
export const fetchAllGroups = async (instanceToken: string): Promise<Group[]> => {
  const response = await apiClient.get<GroupsResponse>('/group/fetchAllGroups', {
    headers: {
      apikey: instanceToken,
    },
  });
  return response.data.data || [];
};

/**
 * Get group info by ID
 * GET /group/info/:groupId
 * Requires instance token in apikey header
 */
export const getGroupInfo = async (
  instanceToken: string,
  groupId: string
): Promise<Group> => {
  const response = await apiClient.get<{ message: string; data: Group }>(
    `/group/info/${groupId}`,
    {
      headers: {
        apikey: instanceToken,
      },
    }
  );
  return response.data.data;
};

export default {
  fetchAllGroups,
  getGroupInfo,
};
