import useLanguage from '@/locale/useLanguage';
import { ErpLayout } from '@/layout';
import ErpPanel from '@/modules/ErpPanelModule';

export default function Taxes() {
  const translate = useLanguage();
  const entity = 'taxes';

  const dataTableColumns = [
    {
      title: translate('Tax Name'),
      dataIndex: 'taxName',
    },
    {
      title: translate('Tax Value') + ' (%)',
      dataIndex: 'taxValue',
    },
  ];

  const searchConfig = {
    displayLabels: ['taxName'],
    searchFields: 'taxName',
  };

  const deleteModalLabels = ['taxName'];

  const Labels = {
    PANEL_TITLE: translate('Taxes'),
    DATATABLE_TITLE: translate('taxes_list'),
    ADD_NEW_ENTITY: translate('add_new_tax'),
    ENTITY_NAME: translate('Taxes'),
  };

  const configPage = {
    entity,
    ...Labels,
  };
  const config = {
    ...configPage,
    dataTableColumns,
    searchConfig,
    deleteModalLabels,
  };

  return (
    <ErpLayout>
      <ErpPanel config={config}></ErpPanel>
    </ErpLayout>
  );
}

