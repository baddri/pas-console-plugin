import { DocumentTitle, useK8sWatchResource } from '@openshift-console/dynamic-plugin-sdk';
import { useTranslation } from 'react-i18next';
import {
  Content,
  PageSection,
  Label,
  Divider,
  Flex,
  FlexItem,
  Card,
  CardTitle,
  Title,
  CardBody,
} from '@patternfly/react-core';
import './base.css';
import { PageHeader } from '@patternfly/react-component-groups';
import {
  Chart,
  ChartAxis,
  ChartBar,
  ChartDonutThreshold,
  ChartDonutUtilization,
  ChartGroup,
  ChartTooltip,
} from '@patternfly/react-charts/victory';
import {
  ComplianceCheckResultKind,
  ComplianceCheckResultModel,
} from '../types/ComplianceCheckResult';
import { useMemo } from 'react';

interface ComplianceResultData {
  status: string;
  x: string;
  y: number;
  label: string;
}

export default function CompliancePage() {
  const { t } = useTranslation('plugin__console-plugin-template');

  const [data, loaded] = useK8sWatchResource<ComplianceCheckResultKind[]>({
    groupVersionKind: {
      group: ComplianceCheckResultModel.apiGroup,
      version: ComplianceCheckResultModel.apiVersion,
      kind: ComplianceCheckResultModel.kind,
    },
    isList: true,
  });

  const compliancePercentage = useMemo(() => {
    if (!loaded || !data?.length) return 0;
    const passed = data.filter(
      (v) => v.metadata.labels['compliance.openshift.io/check-status'] === 'PASS',
    ).length;
    return (passed / data.length) * 100;
  }, [data, loaded]);

  const { failData, passData, manualData } = useMemo(() => {
    if (!loaded || !data?.length) {
      return { failData: [], passData: [], manualData: [] };
    }

    const result = {
      failData: [] as ComplianceResultData[],
      passData: [] as ComplianceResultData[],
      manualData: [] as ComplianceResultData[],
    };

    // count per suite per status in one pass
    const suiteCount: Record<string, Record<string, number>> = {};

    data.forEach((v) => {
      const suite = v.metadata.labels['compliance.openshift.io/suite'];
      const status = v.metadata.labels['compliance.openshift.io/check-status'];
      if (!suiteCount[suite]) suiteCount[suite] = {};
      suiteCount[suite][status] = (suiteCount[suite][status] ?? 0) + 1;
    });

    data.forEach((v) => {
      const suite = v.metadata.labels['compliance.openshift.io/suite'];
      const status = v.metadata.labels['compliance.openshift.io/check-status'];
      const entry: ComplianceResultData = {
        status,
        x: suite,
        y: suiteCount[suite][status], // actual count, not hardcoded
        label: '',
      };

      if (status === 'FAIL') result.failData.push({ ...entry, label: 'Fail: ' + entry.y });
      if (status === 'PASS') result.passData.push({ ...entry, label: 'Pass: ' + entry.y });
      if (status === 'MANUAL') result.manualData.push({ ...entry, label: 'Manual: ' + entry.y });
    });

    return result;
  }, [data, loaded]);

  // const legendData = [{ name: 'Cats' }, { name: 'Dogs' }, { name: 'Birds' }, { name: 'Mice' }];

  return (
    <>
      <DocumentTitle>{t('Cluster Compliance')}</DocumentTitle>
      <PageHeader
        title="Cluster Compliance"
        subtitle="Continuous compliance monitoring for your OpenShift cluster by PAS Team"
        label={<Label className="pf-v5-u-align-content-center">Pas Admin</Label>}
      />
      <Divider />
      <PageSection>
        <Content>
          <Flex>
            <Flex flex={{ default: 'flex_1' }}>
              <FlexItem>
                <Card width="100%">
                  <CardTitle>
                    <Title headingLevel="h4" size="lg">
                      Compliance Score
                    </Title>
                  </CardTitle>
                  <CardBody>
                    <ChartDonutThreshold
                      constrainToVisibleArea={true}
                      data={[
                        { x: 'Danger at 50%', y: 50 },
                        { x: 'Warning at 60%', y: 75 },
                        { x: 'Comply at 90%', y: 100 },
                      ]}
                      height={200}
                      labels={({ datum }) => (datum.x ? datum.x : null)}
                      padding={{
                        bottom: 0,
                        left: 20,
                        right: 170,
                        top: 10,
                      }}
                      width={350}
                      colorScale={['red', 'yellow', 'blue']}
                    >
                      <ChartDonutUtilization
                        data={{ x: 'Compliance Score', y: compliancePercentage.toFixed(2) }}
                        labels={({ datum }) => (datum.x ? `${datum.x}: ${datum.y}%` : null)}
                        legendData={[
                          { name: 'Comply' },
                          { name: 'Warning at 75%' },
                          { name: `Danger at 50%` },
                        ]}
                        colorScale={['blue', 'yellow', 'red']}
                        legendOrientation="vertical"
                        title={compliancePercentage.toFixed(2) + ' %'}
                        subTitle={'of total ' + data.length}
                        thresholds={[{ value: 60 }, { value: 90 }]}
                      />
                    </ChartDonutThreshold>{' '}
                  </CardBody>
                </Card>
              </FlexItem>
            </Flex>
            <Flex flex={{ default: 'flex_1' }}>
              <FlexItem>
                <Card width="100%">
                  <CardTitle>
                    <Title headingLevel="h4" size="lg">
                      Compliance Suite
                    </Title>
                  </CardTitle>
                  <CardBody>
                    <Chart
                      ariaDesc="Average number of pets"
                      ariaTitle="Bar chart example"
                      domainPadding={{ x: [30, 25] }}
                      // legendData={legendData}
                      legendPosition="bottom"
                      height={255}
                      name="chart2"
                      padding={{
                        bottom: 50, // Adjusted to accommodate legend
                        left: 50,
                        right: 50,
                        top: 30,
                      }}
                      // themeColor={ChartThemeColor.purple}
                      width={450}
                    >
                      <ChartAxis />
                      <ChartAxis dependentAxis showGrid />
                      <ChartGroup offset={15}>
                        <ChartBar
                          themeColor="red"
                          data={failData}
                          labelComponent={<ChartTooltip constrainToVisibleArea />}
                        />
                        <ChartBar
                          themeColor="green"
                          data={passData}
                          labelComponent={<ChartTooltip constrainToVisibleArea />}
                        />
                        <ChartBar
                          themeColor="blue"
                          data={manualData}
                          labelComponent={<ChartTooltip constrainToVisibleArea />}
                        />
                      </ChartGroup>
                    </Chart>
                  </CardBody>
                </Card>
              </FlexItem>
            </Flex>
            <Flex flex={{ default: 'flex_1' }}>
              <FlexItem>Flex item</FlexItem>
              <FlexItem>Flex item</FlexItem>
            </Flex>
          </Flex>
        </Content>
      </PageSection>
    </>
  );
}
