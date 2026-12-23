/*
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { StudyDTO } from '@/shared/types/Study.type.ts';
import { formatDateToDDMMYYYY } from '@/shared/utils/dateFormatter.ts';
import { createColumnHelper } from '@tanstack/react-table';
import { RadioButton, Tooltip } from '@design-system-rte/react';
import StdTagList from '@common/base/StdTagList/StdTagList.tsx';
import { StudyStatusCell } from '@common/data/StudyStatusCell.tsx';
import UserDisplayCell from '@common/layout/UserDisplayCell.tsx';
import { tooltipLabelClassBuilder } from '@/components/header/tooltipLabelClassBuilder.ts';

const columnHelper = createColumnHelper<StudyDTO>();

const getStudyTableHeaders = (t: (value: string) => string) => [
  columnHelper.accessor('name', {
    header: t('home.@study_name'),
    size: 300,
    cell: ({ getValue, row }) => {
      const status = row.original.status;
      const isSelected = row.getIsSelected();

      const handleToggle = (e: React.KeyboardEvent<HTMLDivElement> | React.MouseEvent<HTMLDivElement>) => {
        const target = e.target as HTMLElement;
        if (target.tagName !== 'INPUT') {
          e.preventDefault();
        }
        e.stopPropagation();

        if (row.getCanSelect()) {
          row.toggleSelected(!isSelected);
        }
      };

      return (
        <div
          className={`flex space-x-1 items-center mx-1 ${
            isSelected
              ? "[&_input[type='radio']+div]:opacity-100"
              : "[&_input[type='radio']+div]:opacity-0 [&_input[type='radio']:hover+div]:opacity-100 [&:has([role='button']:hover)_input[type='radio']+div]:opacity-100"
          }`}
        >
          <RadioButton
            groupName="study-table-radio-group"
            aria-label="Radio Button"
            value={row.id}
            labelText=""
            isDisabled={!row.getCanSelect()}
            isChecked={isSelected}
            onChange={() => {
              if (row.getCanSelect()) {
                row.toggleSelected(!isSelected);
              }
            }}
            onClick={handleToggle}
          />
          <Tooltip
            alignment="center"
            position="right"
            label={getValue()}
            showOnEllipsis
            // width 0 + flex-grow: the trigger fills the remaining cell space without widening the column
            triggerStyles={{ flex: '1 1 0%', width: 0, minWidth: 0 }}
          >
            <div
              role="button"
              tabIndex={0}
              onClick={handleToggle}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleToggle(e);
                }
              }}
              className={tooltipLabelClassBuilder(status)}
            >
              {getValue()}
            </div>
          </Tooltip>
        </div>
      );
    },
  }),

  columnHelper.accessor('project', {
    header: t('home.@project'),
    size: 300,
  }),

  columnHelper.accessor('horizon', {
    header: t('home.@horizon'),
    size: 150,
  }),

  columnHelper.accessor('creationDate', {
    header: t('home.@creation_date'),
    size: 300,
    cell: ({ getValue }) => {
      const value = getValue();
      return value ? formatDateToDDMMYYYY(value, true) : '';
    },
  }),

  columnHelper.accessor('createdBy', {
    header: t('home.@user_name'),
    size: 50,
    cell: ({ getValue }) => <div className="py-0.25"><UserDisplayCell nni={getValue() ?? 'Un'} /></div>,
  }),

  columnHelper.accessor('keywords', {
    header: t('home.@keywords'),
    size: 400,
    cell: ({ getValue }) => {
      const tagList = getValue();
      return <StdTagList maxVisibleTags={2} tags={tagList} />;
    },
  }),

  columnHelper.accessor('status', {
    header: t('home.@status'),
    size: 230,
    cell: ({ getValue }) => <StudyStatusCell status={getValue()} />,
  }),

  columnHelper.accessor('generationDate', {
    header: t('home.@generation_date'),
    size: 300,
    cell: ({ getValue }) => {
      const value = getValue();
      return value ? formatDateToDDMMYYYY(value, true) : '';
    },
  }),
];

export default getStudyTableHeaders;
