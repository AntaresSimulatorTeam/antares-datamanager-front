/*
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { createColumnHelper, TableOptions } from '@tanstack/react-table';
import { DropdownItemOption, HypothesisRowData, TableHeadersGetterProps } from '@/shared/types';
import { TRAJECTORY_SELECTION_STATUS, TRAJECTORY_TYPE } from '@/shared/enum/trajectory.ts';
import { CellWithStatus } from '@common/data/CellWithStatus.tsx';
import { LabelWithButtonPreview } from '@common/data/LabelWithButtonPreview.tsx';
import { LabelWithDeleteButton } from '@common/data/LabelWithDeleteButton.tsx';
import { ProgressBar } from '@/components/input/ProgressBar.tsx';
import { getAlignment, hasLabelDefault, noInput } from '@/shared/utils/hypothesisTableUtils.ts';
import { getColumnHeader, getSubRowListWithArea, getSubRowsList, isEmptyRow } from '@/shared/utils/trajectoryUtils.ts';
import { getInformationMessage } from '@/shared/helpers/hypothesisTableHelper.ts';
import { Button, Icon, IconButton, SegmentedControl, Tag, Tooltip } from '@design-system-rte/react';
import { SelectInputWithButton } from '@common/data/SelectInputWithButton.tsx';

const columnHelper = createColumnHelper<HypothesisRowData>();
const getExpandableHypothesisTableHeaders = ({
  t,
  errorInfo,
  setErrorInfo,
  isStudyGenerated,
  progress,
  fileStatus,
  idSelected,
  columnHeader,
  type,
  list,
  hasLinkTrajectory,
  isHvdcActivated,
  hasHvdcCapacities,
}: TableHeadersGetterProps): TableOptions<HypothesisRowData>['columns'] => [
  columnHelper.accessor('hypothesis', {
    header: columnHeader || getColumnHeader(t, type),
    size: type === TRAJECTORY_TYPE.STS ? 200 : 233,
    cell: ({ getValue, row, table }) => {
      const { status, isDefault, hypothesis, trajectory } = row.original;
      const subRowListName = getSubRowsList(row);
      const subRowListWithArea = getSubRowListWithArea(subRowListName, t, type);
      const isTechnology = list?.length ? list?.includes(hypothesis) : false;
      const informationMessage = getInformationMessage(table.getRowCount(), type, row.id, trajectory, hasLinkTrajectory, isHvdcActivated, hasHvdcCapacities);

      return (
        <div className="flex items-center gap-1 py-1">
          {row.getCanExpand() && (
            <IconButton
              iconAppearance="outlined"
              appearance="neutral"
              hierarchy="text"
              aria-label="icon button aria label"
              name={row.getIsExpanded() ? 'arrow-chevron-down' : 'arrow-chevron-right'}
              onClick={row.getToggleExpandedHandler()}
              size="s"
            />
          )}
          <LabelWithButtonPreview
            value={getValue() as string}
            status={status}
            hasPreview={false}
            alignment={getAlignment(row)}
            extraValue={
              hasLabelDefault(row.depth, isDefault ?? false, hypothesis, isTechnology)
                ? `(${t('studyDetails.@default')})`
                : ''
            }
          />
          {row.getCanExpand() && subRowListWithArea && subRowListWithArea?.messageNb > 0 && (
            <Tooltip label={subRowListWithArea?.message} position="right">
              <div className="text-gray-600">{` | +${subRowListWithArea?.messageNb}`}</div>
            </Tooltip>
          )}
          {row.id === informationMessage?.id && informationMessage && (
            <Tooltip
              label={t(informationMessage.messageKey)}
              position="right"
            >
              <Icon
                appearance="outlined"
                aria-label="info"
                color={row.getReadOnly() ? '#6f767b' : '#11161a'}
                name="info"
                size={16}
              />
            </Tooltip>
          )}
        </div>
      );
    },
  }),
  columnHelper.accessor('trajectory', {
    header: t('studyDetails.@trajectory'),
    size: type === TRAJECTORY_TYPE.STS ? 520 : 623,
    cell: ({ row, table: { options } }) => {
      const { trajectory, status, hypothesis } = row.original;
      if (type && isEmptyRow(type, hypothesis, row.depth, t)) return null;
      return trajectory?.trajectoryName && status !== TRAJECTORY_SELECTION_STATUS.MISSING ? (
        <div className="flex w-full items-center gap-2 py-1">
          <LabelWithDeleteButton
            label={trajectory.trajectoryName}
            isDeletable={!isStudyGenerated}
            onClick={() => {
              setErrorInfo({ index: row.index, message: '' });
              options?.meta?.updateData?.(
                row.id,
                trajectory?.id,
                status === TRAJECTORY_SELECTION_STATUS.ERROR ? 'emptyError' : 'empty',
              );
            }}
          />
        </div>
      ) : (
        <div className="flex w-full items-center justify-start py-0.5">
          <SelectInputWithButton
            onSelect={(value: DropdownItemOption) => {
              setErrorInfo({ index: row.index, message: '' });
              options?.meta?.updateData?.(row.id, value.id, 'success');
            }}
            onSearch={async (value?: string) => options?.meta?.search?.(value ?? '', row.id)}
            onClickButton={() => {
              setErrorInfo({ index: row.index, message: '' });
              void options?.meta?.importData?.(row.id);
            }}
            isDisabled={row.getReadOnly()}
          />
          {errorInfo.message && row.index === errorInfo.index && (
            <div className="text-content-danger-default">{errorInfo.message}</div>
          )}
        </div>
      );
    },
  }),
  ...(type === TRAJECTORY_TYPE.STS
    ? [
        columnHelper.accessor('timeSeries', {
          header: t('home.@time_series'),
          size: 160,
          cell: ({ row, table: { options } }) => {
            if (row.depth === 0) return null;
            const { trajectory, status } = row.original;
            const hasTrajectory =
              trajectory?.hasTimeSeries && trajectory?.trajectoryName && status === TRAJECTORY_SELECTION_STATUS.OK;
            return (
              <Button
                label={t('studyDetails.@preview')}
                onClick={() => void options?.meta?.viewData?.(row.id)}
                hierarchy="primary"
                disabled={(row.getReadOnly() && !hasTrajectory) || (!isStudyGenerated && !hasTrajectory)}
                icon="visibility-show"
                iconAppearance="filled"
                size="s"
              />
            );
          },
        }),
      ]
    : []),

  ...(type === TRAJECTORY_TYPE.ADEQUACY_PATCH
    ? [
      columnHelper.accessor('recalculate', {
        header: '',
        size: 220,
        cell: ({ row, table: { options } }) => {
          const { trajectory, status, recalculate } = row.original;
          const hasTrajectory = status === TRAJECTORY_SELECTION_STATUS.OK && !!trajectory?.trajectoryName?.length;
          if (row.depth === 1 || row.index !== 1 || !hasTrajectory) return null;
          if (row?.getReadOnly() && hasTrajectory) {
            return (<Tag iconName="check" compactSpacing={true} color="neutral" tagType="decorative" label={recalculate ? t('settings.@recalculate') : t('settings.@read')}/>);
          } else {
            return (
              <div className="[&_span[class*='segment-selected-indicator']]:!transition-none">
                <SegmentedControl
                  appearance="brand"
                  onChange={(value: string) => void options?.meta?.activate?.(value === 'option2')}
                  options={[
                    {
                      id: 'option1',
                      labelText: t('settings.@read'),
                    },
                    {
                      id: 'option2',
                      labelText: t('settings.@recalculate'),
                    },
                  ]}
                  selectedSegment={recalculate ? 'option2' : 'option1'}
                  isCompact={true}
                />
              </div>
            );
          }
        },
      }),
    ]
    : []),

  columnHelper.accessor('status', {
    header: t('home.@status'),
    size: type === TRAJECTORY_TYPE.STS ? 200 : 233,
    cell: ({ row, table: { options } }) => {
      const { status, isDefault, hypothesis, isDeletable } = row.original;
      const hasNoInput = noInput(row, type);

      if (
        hypothesis === t('thermal.@specific') ||
        hypothesis === t('settings.@title') ||
        (hasNoInput && isDefault) ||
        (hasNoInput && !isDefault && isStudyGenerated)
      )
        return null;
      if (hasNoInput && !isDefault) {
        return (
          <div className={`${isDeletable ? 'pointer-events-auto visible' : 'pointer-events-none invisible'}`}>
            <IconButton
              iconAppearance="outlined"
              appearance="brand"
              hierarchy="text"
              aria-label="icon button aria label"
              name="delete"
              onClick={() => void options?.meta?.removeRow?.(hypothesis, row.id)}
              size="s"
            />
          </div>
        );
      } else {
        const shouldShowProgressBar = progress > 0 && fileStatus === 'loading' && idSelected === row.id;

        return shouldShowProgressBar ? (
          <ProgressBar statusFile={fileStatus} progressValue={progress} />
        ) : (
          <div className="flex items-center gap-1">
            <CellWithStatus status={status} />
            {options?.meta?.removeRow &&
              !isDefault &&
              !isStudyGenerated &&
              !(type === TRAJECTORY_TYPE.ADEQUACY_PATCH && row.id === '1') && (
              <div className={`${isDeletable ? 'pointer-events-auto visible' : 'pointer-events-none invisible'}`}>
                <IconButton
                  iconAppearance="outlined"
                  appearance="brand"
                  hierarchy="text"
                  aria-label="icon button aria label"
                  name="delete"
                  onClick={() => void options?.meta?.removeRow?.(hypothesis, row.id)}
                  size="s"
                />
              </div>
            )}
          </div>
        );
      }
    },
  }),
];

export default getExpandableHypothesisTableHeaders;
