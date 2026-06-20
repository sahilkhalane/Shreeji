import { InsertProductionLogData, ListMachinesData, UpdateUserData, GetProductionLogsForMachineData } from '../';
import { UseDataConnectQueryResult, useDataConnectQueryOptions, UseDataConnectMutationResult, useDataConnectMutationOptions} from '@tanstack-query-firebase/react/data-connect';
import { UseQueryResult, UseMutationResult} from '@tanstack/react-query';
import { DataConnect } from 'firebase/data-connect';
import { FirebaseError } from 'firebase/app';


export function useInsertProductionLog(options?: useDataConnectMutationOptions<InsertProductionLogData, FirebaseError, void>): UseDataConnectMutationResult<InsertProductionLogData, undefined>;
export function useInsertProductionLog(dc: DataConnect, options?: useDataConnectMutationOptions<InsertProductionLogData, FirebaseError, void>): UseDataConnectMutationResult<InsertProductionLogData, undefined>;

export function useListMachines(options?: useDataConnectQueryOptions<ListMachinesData>): UseDataConnectQueryResult<ListMachinesData, undefined>;
export function useListMachines(dc: DataConnect, options?: useDataConnectQueryOptions<ListMachinesData>): UseDataConnectQueryResult<ListMachinesData, undefined>;

export function useUpdateUser(options?: useDataConnectMutationOptions<UpdateUserData, FirebaseError, void>): UseDataConnectMutationResult<UpdateUserData, undefined>;
export function useUpdateUser(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateUserData, FirebaseError, void>): UseDataConnectMutationResult<UpdateUserData, undefined>;

export function useGetProductionLogsForMachine(options?: useDataConnectQueryOptions<GetProductionLogsForMachineData>): UseDataConnectQueryResult<GetProductionLogsForMachineData, undefined>;
export function useGetProductionLogsForMachine(dc: DataConnect, options?: useDataConnectQueryOptions<GetProductionLogsForMachineData>): UseDataConnectQueryResult<GetProductionLogsForMachineData, undefined>;
