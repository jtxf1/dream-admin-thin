import type { Monitor } from "@/api/monitor/monitor";

export interface ISystemMonitorSectionTitles {
  gauge?: string;
  config?: string;
  chart?: string;
}

export interface IReSystemMonitorPanelProps {
  /** 监控数据 */
  monitor: Monitor;
  /** CPU 使用率 */
  cpuValue: number;
  /** 内存使用率 */
  romValue: number;
  /** Swap 使用率 */
  swapValue: number;
  /** CPU 折线图数据 */
  cpuData: number[];
  /** 内存折线图数据 */
  romData: number[];
  /** 时间轴数据 */
  xData: string[];
  /** 区块标题 */
  sectionTitles?: ISystemMonitorSectionTitles;
}
