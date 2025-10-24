import React, { useState, useEffect, useRef } from 'react';
import styles from './styles.module.css';
import Split from "react-split";
import "./split.css";
import { MenuItem, SearchSuggestion } from './types';
import mermaid from "mermaid";

// 模拟数据
const mockMenuData: MenuItem[] = [
  {
    id: 'module-user',
    name: 'User Module',
    type: 'module',
    parentId: null,
    children: [
      {
        id: 'func-getUser',
        name: 'UserService.getUser',
        type: 'function',
        parentId: 'module-user',
        path: 'src/services/UserService.php',
        startLine: 25,
        endLine: 45
      },
      {
        id: 'func-createUser',
        name: 'UserService.createUser',
        type: 'function',
        parentId: 'module-user',
        path: 'src/services/UserService.php',
        startLine: 47,
        endLine: 68
      },
      {
        id: 'func-updateUser',
        name: 'UserService.updateUser',
        type: 'function',
        parentId: 'module-user',
        path: 'src/services/UserService.php',
        startLine: 70,
        endLine: 92
      }
    ]
  },
  {
    id: 'module-order',
    name: 'Order Module',
    type: 'module',
    parentId: null,
    children: [
      {
        id: 'func-createOrder',
        name: 'OrderService.createOrder',
        type: 'function',
        parentId: 'module-order',
        path: 'src/services/OrderService.php',
        startLine: 18,
        endLine: 42
      },
      {
        id: 'func-getOrder',
        name: 'OrderService.getOrder',
        type: 'function',
        parentId: 'module-order',
        path: 'src/services/OrderService.php',
        startLine: 44,
        endLine: 60
      }
    ]
  },
  {
    id: 'module-payment',
    name: 'Payment Module',
    type: 'function',
    parentId: null,
    children: [
      {
        id: 'func-processPayment',
        name: 'PaymentGateway.processPayment',
        type: 'function',
        parentId: 'module-payment',
        path: 'src/gateways/PaymentGateway.php',
        startLine: 32,
        endLine: 78
      }
    ]
  }
];

const mockMermaidData: Record<string, string> = {
  'UserService.getUser': `
    sequenceDiagram
    participant Controller as Border::newOrdersAction
    Controller->>ShopModel: formatShopIdListAndAuth()
    Controller->>ShopModel: getShopListByOrderConfirmMethod()
    ShopModel->>ShopModel: getShopOrderConfirmMethod()
    ShopModel->>ShopModel: getShopBaseInfoChunkBySize()
    ShopModel->>ShopModel: getShopBaseInfoByIDs()
    ShopModel->>ShopModel: getShopCommonInfo()
    Controller->>TradeModel: setRequestSourceVersion()
    Controller->>ShopModel: getShopInfoAndFilterByAttribute()
    ShopModel->>ShopModel: getShopBaseInfoByIDs()
    ShopModel->>ShopModel: getShopCommonInfo()
    ShopModel->>ShopExtModel: filterShopByGrayAndBAppBackupValue()
    ShopExtModel->>Apollo: getOpenapiBAppBackupGray()
    Apollo->>Apollo: getApolloConfig()
    Controller->>ShopModel: isHitMixedDeliveryGray()
    Controller->>OrderBaseModel: getNewAndHighLightOrderByShopIDs()
    OrderBaseModel->>OrderDataModel: getNewOrders()
    OrderDataModel->>OrderDataModel: _formatUnfinishedListParams()
    OrderDataModel->>OrderDataModel: _unfinishedOrderList()
    OrderDataModel->>Order: getUnfinishedOrderList()
    OrderDataModel->>Apollo: getApolloConfig()
    OrderBaseModel->>OrderDataModel: getNewHightLightOrders()
    OrderDataModel->>Apollo: getApolloConfig()
    OrderDataModel->>OrderDataModel: _formatUnfinishedListParams()
    OrderDataModel->>OrderDataModel: _unfinishedOrderList()
    OrderDataModel->>Order: getUnfinishedOrderList()
    OrderDataModel->>Apollo: getApolloConfig()
    OrderBaseModel->>OrderTicketModel: needPrintTicket()
    OrderTicketModel->>OrderBaseModel: isNotCanceledByShop()
    OrderBaseModel->>OrderItemModel: convertOrderItemList()
    OrderItemModel->>ItemModel: getItemListByItemIds()
    ItemModel->>ClientModel: getItemClient()
    OrderItemModel->>CurrencyConvertor: getCurrencyEntity()
    CurrencyConvertor->>CurrencyConvertor: getCurrencySymbol()
    CurrencyConvertor->>CurrencyConvertor: formatCents2Yuan()
    OrderBaseModel->>Constant: getDisplayStatusText()
    OrderBaseModel->>Constant: getActions()
    OrderBaseModel->>OrderBaseModel: getDisplayInfo()
    OrderBaseModel->>OrderBaseModel: _convertInfoByDisplayStatus()
    OrderBaseModel->>OrderBaseModel: getDisplayStatusByOrderStatus()
    OrderBaseModel->>OrderBaseModel: _isShowCountDown()
    OrderBaseModel->>OrderBaseModel: getPreparedTime()
    OrderBaseModel->>RedisService: getFusionClient()
    OrderBaseModel->>OrderBaseModel: checkCancelApply()
    OrderBaseModel->>OrderItemModel: convertOrderItemList()
    OrderItemModel->>ItemModel: getItemListByItemIds()
    ItemModel->>ClientModel: getItemClient()
    OrderItemModel->>CurrencyConvertor: getCurrencyEntity()
    CurrencyConvertor->>CurrencyConvertor: getCurrencySymbol()
    CurrencyConvertor->>CurrencyConvertor: formatCents2Yuan()
    OrderBaseModel->>OrderBaseModel: _convertInfoBySubStatus()
    OrderBaseModel->>OrderBaseModel: checkCancelApply()
    OrderBaseModel->>OrderBaseModel: _convertInfoByDeliveryType()
    OrderBaseModel->>OrderBaseModel: checkCancelApply()
    OrderBaseModel->>OrderBaseModel: getPreparedTime()
    OrderBaseModel->>RedisService: getFusionClient()
    OrderBaseModel->>OrderBaseModel: _convertInfoByReminder()
    OrderBaseModel->>OrderBaseModel: setBETA4NewOrders()
    OrderBaseModel->>OrderBaseModel: getBETATimeMap()
    OrderBaseModel->>ShopModel: mayUseBETATimeOrderByShopInfo()
    ShopModel->>ShopModel: inBetaWhiteListByShopInfo()
    ShopModel->>Apollo: getAllApolloInfo()
    OrderBaseModel->>ShopModel: batchGetShopETATime()
    ShopModel->>ShopModel: packageBatchData()
    ShopModel->>Forecastor: batchGetShopETA()
    Forecastor->>Forecastor: _getClient()
    OrderBaseModel->>OrderBaseModel: getMealTimeStatus()
    Controller->>ShopModel: getDefaultTtsConf()
    Controller->>ShopModel: ttsConfFilter()
  `,
  'OrderService.createOrder': `
    sequenceDiagram
      participant Client
      participant API Gateway
      participant OrderService
      participant UserService
      participant PaymentGateway
      participant Database
        
      Client->>API Gateway: POST /orders
      API Gateway->>OrderService: createOrder(orderData)
      OrderService->>UserService: getUser(userId)
      UserService-->>OrderService: userData
      OrderService->>PaymentGateway: processPayment(paymentData)
      PaymentGateway-->>OrderService: paymentResult
      OrderService->>Database: saveOrder(orderData)
      Database-->>OrderService: orderId
      OrderService-->>API Gateway: orderResponse
      API Gateway-->>Client: 201 Created + orderData
  `,
  'PaymentGateway.processPayment': `
    sequenceDiagram
      participant OrderService
      participant PaymentGateway
      participant ExternalPaymentAPI
      participant Database
        
      OrderService->>PaymentGateway: processPayment(paymentData)
      PaymentGateway->>ExternalPaymentAPI: sendPaymentRequest(paymentData)
      ExternalPaymentAPI-->>PaymentGateway: paymentResponse
      PaymentGateway->>Database: logPayment(paymentData, response)
      Database-->>PaymentGateway: logId
      PaymentGateway-->>OrderService: paymentResult
  `
};

const mockSourceCode: Record<string, string> = {
  'UserService.getUser': `
    class UserService {
        private $userRepository;
        private $authService;
        
        public function __construct(UserRepository $userRepository, AuthService $authService) {
            $this->userRepository = $userRepository;
            $this->authService = $authService;
        }
        
        public function getUser(string $userId, string $token): UserDto {
            // 验证token
            if (!$this->authService->validateToken($token)) {
                throw new UnauthorizedException("Invalid token");
            }
            
            // 查询用户
            $user = $this->userRepository->findById($userId);
            if (!$user) {
                throw new UserNotFoundException("User not found");
            }
            
            // 转换为DTO
            return UserMapper::toDto($user);
        }
    }
  `,
  'OrderService.createOrder': `
    class OrderService {
        private $orderRepository;
        private $userService;
        private $paymentGateway;
        
        public function __construct(OrderRepository $orderRepository, UserService $userService, PaymentGateway $paymentGateway) {
            $this->orderRepository = $orderRepository;
            $this->userService = $userService;
            $this->paymentGateway = $paymentGateway;
        }
        
        public function createOrder(array $orderData, string $userId): OrderDto {
            // 获取用户信息
            $user = $this->userService->getUser($userId, $orderData['token']);
            
            // 处理支付
            $paymentResult = $this->paymentGateway->processPayment([
                'amount' => $orderData['totalAmount'],
                'userId' => $userId,
                'paymentMethod' => $orderData['paymentMethod']
            ]);
            
            if (!$paymentResult['success']) {
                throw new PaymentFailedException("Payment processing failed");
            }
            
            // 创建订单
            $order = new Order();
            $order->setUserId($userId);
            $order->setItems($orderData['items']);
            $order->setTotalAmount($orderData['totalAmount']);
            $order->setPaymentId($paymentResult['paymentId']);
            $order->setStatus('created');
            
            $savedOrder = $this->orderRepository->save($order);
            
            return OrderMapper::toDto($savedOrder);
        }
    }
  `,
  'PaymentGateway.processPayment': `
    class PaymentGateway {
        private $apiClient;
        private $paymentLogger;
        
        public function __construct(ApiClient $apiClient, PaymentLogger $paymentLogger) {
            $this->apiClient = $apiClient;
            $this->paymentLogger = $paymentLogger;
        }
        
        public function processPayment(array $paymentData): array {
            try {
                // 构建支付请求
                $requestData = [
                    'merchant_id' => env('PAYMENT_MERCHANT_ID'),
                    'amount' => $paymentData['amount'],
                    'currency\' => \'CNY',
                    'user_id' => $paymentData['userId'],
                    'payment_method' => $paymentData['paymentMethod'],
                    'timestamp' => time()
                ];
                
                // 发送支付请求到外部API
                $response = $this->apiClient->post('/payments/process', $requestData);
                
                // 记录支付日志
                $logId = $this->paymentLogger->log([
                    'paymentData' => $paymentData,
                    'response' => $response,
                    'status' => $response['success'] ? 'success' : 'failed'
                ]);
                
                return [
                    'success' => $response['success'],
                    'paymentId' => $response['paymentId'] ?? null,
                    'logId' => $logId,
                    'message\' => $response[\'message\'] ?? \'Payment processed'
                ];
            } catch (Exception $e) {
                // 记录错误日志
                $this->paymentLogger->log([
                    'paymentData' => $paymentData,
                    'error' => $e->getMessage(),
                    'status\' => \'error'
                ]);
                
                return [
                    'success' => false,
                    'message' => 'Payment processing failed: ' . $e->getMessage()
                ];
            }
        }
    }
  `
};

const mockLLMAnalysis: Record<string, string> = {
  'UserService.getUser': `
    <div class="text-sm text-text-primary space-y-3">
        <div>
            <h4 class="font-medium text-text-primary mb-1">功能概述</h4>
            <p class="text-text-secondary text-xs leading-relaxed">
                该方法用于根据用户ID获取用户信息，包含token验证、用户查询和DTO转换三个主要步骤。
            </p>
        </div>
        <div>
            <h4 class="font-medium text-text-primary mb-1">关键逻辑</h4>
            <ul class="text-text-secondary text-xs leading-relaxed space-y-1">
                <li>• 首先验证token的有效性</li>
                <li>• 从数据库查询用户信息</li>
                <li>• 处理用户不存在的异常</li>
                <li>• 将实体转换为DTO返回</li>
            </ul>
        </div>
        <div>
            <h4 class="font-medium text-text-primary mb-1">依赖服务</h4>
            <ul class="text-text-secondary text-xs leading-relaxed space-y-1">
                <li>• AuthService: 负责token验证</li>
                <li>• UserRepository: 数据库访问层</li>
                <li>• UserMapper: 实体-DTO转换</li>
            </ul>
        </div>
    </div>
  `,
  'OrderService.createOrder': `
    <div class="text-sm text-text-primary space-y-3">
        <div>
            <h4 class="font-medium text-text-primary mb-1">功能概述</h4>
            <p class="text-text-secondary text-xs leading-relaxed">
                该方法用于创建新订单，包含用户验证、支付处理、订单保存等完整的订单创建流程。
            </p>
        </div>
        <div>
            <h4 class="font-medium text-text-primary mb-1">关键逻辑</h4>
            <ul class="text-text-secondary text-xs leading-relaxed space-y-1">
                <li>• 获取并验证用户信息</li>
                <li>• 调用支付网关处理支付</li>
                <li>• 处理支付失败的异常情况</li>
                <li>• 创建订单实体并保存到数据库</li>
                <li>• 转换为DTO返回给客户端</li>
            </ul>
        </div>
        <div>
            <h4 class="font-medium text-text-primary mb-1">依赖服务</h4>
            <ul class="text-text-secondary text-xs leading-relaxed space-y-1">
                <li>• UserService: 用户信息获取</li>
                <li>• PaymentGateway: 支付处理</li>
                <li>• OrderRepository: 订单数据访问</li>
                <li>• OrderMapper: 实体-DTO转换</li>
            </ul>
        </div>
    </div>
  `,
  'PaymentGateway.processPayment': `
    <div class="text-sm text-text-primary space-y-3">
        <div>
            <h4 class="font-medium text-text-primary mb-1">功能概述</h4>
            <p class="text-text-secondary text-xs leading-relaxed">
                该方法处理支付请求，通过外部支付API完成支付处理，并记录详细的支付日志。
            </p>
        </div>
        <div>
            <h4 class="font-medium text-text-primary mb-1">关键逻辑</h4>
            <ul class="text-text-secondary text-xs leading-relaxed space-y-1">
                <li>• 构建标准化的支付请求数据</li>
                <li>• 调用外部支付API处理支付</li>
                <li>• 详细记录支付过程和结果</li>
                <li>• 处理支付成功和失败的不同情况</li>
                <li>• 异常捕获和错误处理</li>
            </ul>
        </div>
        <div>
            <h4 class="font-medium text-text-primary mb-1">依赖服务</h4>
            <ul class="text-text-secondary text-xs leading-relaxed space-y-1">
                <li>• ApiClient: 外部API调用</li>
                <li>• PaymentLogger: 支付日志记录</li>
                <li>• 外部支付API: 实际支付处理</li>
            </ul>
        </div>
    </div>
  `
};

const MainDashboard: React.FC = () => {
  // 状态声明
  const [currentSelectedFunction, setCurrentSelectedFunction] = useState<string | null>(null);//当前被选中的函数名
  const [currentScale, setCurrentScale] = useState<number>(1);//当前缩放比例
  const [mermaidSvg, setMermaidSvg] = useState<string>("");//当前缩放比例
  const [sidebarSearchQuery, setSidebarSearchQuery] = useState<string>('');//侧边栏搜索
  const [globalSearchQuery, setGlobalSearchQuery] = useState<string>('');//全局搜索
  const [searchSuggestions, setSearchSuggestions] = useState<SearchSuggestion[]>([]);//搜索联想/建议的数组
  const [showSearchSuggestions, setShowSearchSuggestions] = useState<boolean>(false);//建议下拉是否显示
  //用来控制代码抽屉（drawer）显示与加载状态：是否打开、代码是否加载中、分析是否加载中（布尔值）。
  const [showCodeDrawer, setShowCodeDrawer] = useState<boolean>(false);
  const [isCodeLoading, setIsCodeLoading] = useState<boolean>(false);
  const [isAnalysisLoading, setIsAnalysisLoading] = useState<boolean>(false);
  //expandedModules 是一个 Set，记录哪些模块在目录树中被展开（以模块 id 为键）。用来控制折叠/展开状态。
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  //存储在图表中被选中的函数（可能与侧边栏选择分开），用于高亮图中节点等。
  const [selectedFunctionInDiagram, setSelectedFunctionInDiagram] = useState<string | null>(null);
  //用于实现“拖拽平移容器”功能
  const [isDragging, setIsDragging] = useState(false);//是否在拖拽中
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);//保存初始鼠标位置 {x,y}
  const [scrollStart, setScrollStart] = useState<{ left: number; top: number } | null>(null);//保存开始拖拽时容器的滚动位置 {left, top}

  // Refs 引用说明
  const mermaidInstanceRef = useRef<any>(null); //保存 Mermaid 实例（library 对象）的引用，避免每次重新 import/initialize
  const searchTimeoutRef = useRef<number | null>(null);//保存搜索时的定时器 ID（用于防抖 debounce）
  //DOM 引用
  const mermaidDiagramRef = useRef<HTMLDivElement>(null);//放 Mermaid 渲染后图表的容器 div
  const containerRef = useRef<HTMLDivElement>(null);//外层可滚动容器（用于拖拽滚动）
  const contentRef = useRef<HTMLDivElement>(null);//内部内容容器（备用：可能用于测量/定位等）
  

  //鼠标拖拽相关事件处理函数
  //当鼠标按下（通常在容器上）时触发
  const handleMouseDown = (e: React.MouseEvent) => {
  if (!containerRef.current) return;
  setIsDragging(true);
  setDragStart({ x: e.clientX, y: e.clientY });
  setScrollStart({
    left: containerRef.current.scrollLeft,
    top: containerRef.current.scrollTop,
  });
};

//鼠标移动
const handleMouseMove = (e: React.MouseEvent) => {
  if (!isDragging || !containerRef.current || !dragStart || !scrollStart) return;
  const dx = e.clientX - dragStart.x;
  const dy = e.clientY - dragStart.y;
  containerRef.current.scrollLeft = scrollStart.left - dx;
  containerRef.current.scrollTop = scrollStart.top - dy;
};

//鼠标松开
const handleMouseUp = () => {
  setIsDragging(false);
};

  // 设置页面标题
  useEffect(() => {
    const originalTitle = document.title;
    document.title = '链码析 - 代码调用链可视化平台';
    return () => {
      document.title = originalTitle;
    };
  }, []);

  // 初始化 Mermaid
useEffect(() => {
  try {
    // TypeScript 兼容方式
    import('mermaid').then((mermaidModule) => {
      const mermaidInstance = mermaidModule.default || mermaidModule;
      mermaidInstance.initialize({
        startOnLoad: false,//不自动渲染
        theme: 'default',//默认主题
        sequence: {
          showSequenceNumbers: false,
          useMaxWidth: true,
        },
      });
      mermaidInstanceRef.current = mermaidInstance;
    });
  } catch (err) {
    console.error('Mermaid 初始化失败:', err);
  }

  return () => {
    mermaidInstanceRef.current = null;
  };
}, []);


  // 渲染目录树
  const renderDirectoryTree = () => {
    const renderMenuItem = (item: MenuItem, level: number = 0) => {
      if (item.type === 'module') {
        const isExpanded = expandedModules.has(item.id);
        
        return (
          <div key={item.id} className="mb-2">
            <div 
              className={`flex items-center justify-between p-3 rounded-lg ${styles.menuItemHover} cursor-pointer`}
              onClick={() => {
                const newExpandedModules = new Set(expandedModules);
                if (isExpanded) {
                  newExpandedModules.delete(item.id);
                } else {
                  newExpandedModules.add(item.id);
                }
                setExpandedModules(newExpandedModules);
              }}
            >
              <div className="flex items-center space-x-3">
                <i className="fas fa-folder text-secondary text-sm"></i>
                <span className="text-sm font-medium text-text-primary">{item.name}</span>
              </div>
              <i 
                className={`fas fa-chevron-right text-xs text-text-secondary transform transition-transform ${
                  isExpanded ? 'rotate-90' : ''
                }`}
              ></i>
            </div>
            {isExpanded && (
              <div className="ml-6 mt-1 space-y-1">
                {item.children?.map(child => renderMenuItem(child, level + 1))}
              </div>
            )}
          </div>
        );
      }

      if (item.type === 'function') {
        const isSelected = currentSelectedFunction === item.name;
        
        return (
          <div 
            key={item.id}
            className={`p-2 rounded-lg ${styles.menuItemHover} cursor-pointer ${
              isSelected ? styles.menuItemSelected : ''
            }`}
            onClick={() => selectFunction(item.name)}
          >
            <i className="fas fa-code text-xs mr-2 text-text-secondary"></i>
            <span className="text-sm text-text-primary">{item.name}</span>
          </div>
        );
      }

      return null;
    };

    return mockMenuData.map(module => renderMenuItem(module));
  };

  // 选择函数
  const selectFunction = (funcName: string) => {
    setCurrentSelectedFunction(funcName);
    updateBreadcrumb(funcName);
    renderMermaidDiagram(funcName);
  };

  // 更新面包屑
  const updateBreadcrumb = (funcName: string) => {
    // 面包屑会在JSX中动态渲染
  };

  

  // 渲染 Mermaid 图（React 安全版）
const renderMermaidDiagram = async (funcName: string) => {
  console.log("渲染函数被调用", funcName);

  const diagramText = mockMermaidData[funcName] ||`
    sequenceDiagram
      participant A
      participant B
      A->>B: 调用 ${funcName}()
      B-->>A: 返回结果
  `;

  // 初始化 Mermaid 实例（只初始化一次）
  if (!mermaidInstanceRef.current) {
    mermaidInstanceRef.current = mermaid;
    mermaidInstanceRef.current.initialize({ startOnLoad: false });
  }

  // 检查容器是否存在
  const container = mermaidDiagramRef.current;
  if (!container) {
    console.error("Mermaid 容器不存在，无法渲染");
    return;
  }

  // 显示加载状态
  setMermaidSvg(`
    <div style="text-align:center; padding: 1rem; color: gray;">
      <div class="loader"></div>
      <p>生成调用链图中...</p>
    </div>
  `);

  // ⚠️ 核心修复：等待 DOM 完成挂载后再渲染
  await new Promise((resolve) => setTimeout(resolve, 100)); // 延迟一点时间，确保 DOM 在 React commit 后稳定

  const id = `mermaid-${funcName.replace(/[^a-zA-Z0-9]/g, "_")}`;

  try {
    const { svg }: { svg: string } = await mermaidInstanceRef.current.render(id, diagramText);
    console.log("Mermaid 生成成功 ✅");
    setMermaidSvg(svg);
  } catch (err) {
    console.error("Mermaid 渲染失败 ❌", err);
    setMermaidSvg(`
      <div style="color:red; text-align:center;">
        渲染失败，请检查 Mermaid 代码
      </div>
    `);
  }
};

//为Mermaid节点添加事件
useEffect(() => {
  if (!mermaidSvg) return;
  const wrapper = mermaidDiagramRef.current;
  if (!wrapper) return;

  const svg = wrapper.querySelector('svg');
  if (!svg) return;

  // 选中所有文本节点（participant + arrow label）
  const textNodes = svg.querySelectorAll('text');

  textNodes.forEach(textNode => {
    const nodeElement = textNode as unknown as HTMLElement;
    const rawText = nodeElement.textContent?.trim() || '';

    // 转换成 mock 数据 key，例如 "OrderService: createOrder(orderData)" -> "OrderService.createOrder"
    const funcNameMatch = rawText.match(/^(\w+Service)[:.]?\s*(\w+)/);
    if (!funcNameMatch) return;

    const funcName = `${funcNameMatch[1]}.${funcNameMatch[2]}`;
    if (!mockSourceCode[funcName]) return;

    nodeElement.style.cursor = 'pointer';

    // 清理旧事件，防止重复绑定
    const clone = nodeElement.cloneNode(true) as HTMLElement;
    nodeElement.parentNode?.replaceChild(clone, nodeElement);

    clone.addEventListener('click', () => showFunctionDetails(funcName));
    clone.addEventListener('mouseenter', () => {
      clone.style.fill = 'rgba(55, 67, 106, 0.1)';
    });
    clone.addEventListener('mouseleave', () => {
      clone.style.fill = '';
    });
  });
}, [mermaidSvg]);




// 显示函数详情
const showFunctionDetails = (funcName: string) => {
    setSelectedFunctionInDiagram(funcName);
    setIsCodeLoading(true);
    setIsAnalysisLoading(true);

    // 模拟代码加载
    setTimeout(() => {
      setIsCodeLoading(false);
      
      // 模拟LLM解析
      setTimeout(() => {
        setIsAnalysisLoading(false);
      }, 1000);
    }, 500);

    // 在小屏幕上显示抽屉
    if (window.innerWidth < 1500) {
      setShowCodeDrawer(true);
    }
  };

  // 搜索功能
  const handleSearch = (query: string) => {
    if (!query.trim()) {
      setShowSearchSuggestions(false);
      return;
    }

    // 模拟搜索联想
    const suggestions = mockMenuData.flatMap(module => 
      (module.children || []).filter(child => 
        child.type === 'function' && 
        child.name.toLowerCase().includes(query.toLowerCase())
      ).map(child => ({ id: child.id, name: child.name }))
    );

    setSearchSuggestions(suggestions);
    setShowSearchSuggestions(true);
  };

  // 处理搜索输入
  const handleSearchInputChange = (value: string, type: 'sidebar' | 'global') => {
    if (type === 'sidebar') {
      setSidebarSearchQuery(value);
    } else {
      setGlobalSearchQuery(value);
    }

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = window.setTimeout(() => {
      handleSearch(value);
    }, 300);
  };

  // 从搜索选择函数
  const selectFunctionFromSearch = (funcName: string) => {
    selectFunction(funcName);
    setShowSearchSuggestions(false);
    setSidebarSearchQuery('');
    setGlobalSearchQuery('');
  };

  // 复制功能
  const copyToClipboard = async (text: string, buttonId: string) => {
    try {
      await navigator.clipboard.writeText(text);
      const button = document.getElementById(buttonId);
      if (button) {
        const originalContent = button.innerHTML;
        button.innerHTML = '<i class="fas fa-check text-xs"></i>';
        
        setTimeout(() => {
          button.innerHTML = originalContent;
        }, 1000);
      }
    } catch (error) {
      console.error('复制失败:', error);
    }
  };

  // 处理搜索框焦点
  const handleSearchFocus = (query: string) => {
    if (query.trim()) {
      handleSearch(query);
    }
  };

  const handleSearchBlur = () => {
    setTimeout(() => {
      setShowSearchSuggestions(false);
    }, 200);
  };

  // 渲染代码内容
  const renderCodeContent = () => {
    if (isCodeLoading) {
      return (
        <div className="flex items-center justify-center h-full">
          <div className={`${styles.loadingSpinner} mr-3`}></div>
          <span className="text-text-secondary">加载源代码中...</span>
        </div>
      );
    }

    const sourceCode = mockSourceCode[selectedFunctionInDiagram || ''] || '// 未找到源代码';
    return (
      <pre>
        <code className="language-php text-xs">{sourceCode}</code>
      </pre>
    );
  };

  // 渲染分析内容
  const renderAnalysisContent = () => {
    if (isAnalysisLoading) {
      return (
        <div className="flex items-center justify-center h-full">
          <div className={`${styles.loadingSpinner} mr-3`}></div>
          <span className="text-text-secondary">LLM解析中...</span>
        </div>
      );
    }

    const analysis = mockLLMAnalysis[selectedFunctionInDiagram || ''] || '<p class="text-text-secondary text-sm">LLM解析失败</p>';
    return (
      <div dangerouslySetInnerHTML={{ __html: analysis }} />
    );
  };

  // 渲染面包屑
  const renderBreadcrumb = () => {
    if (!currentSelectedFunction) {
      return (
        <>
          <span className="text-text-secondary">根目录</span>
          <i className="fas fa-chevron-right text-xs text-text-secondary"></i>
          <span className="text-text-primary font-medium">选择函数查看调用链</span>
        </>
      );
    }

    const [moduleName] = currentSelectedFunction.split('.');
    return (
      <>
        <span className="text-text-secondary">{moduleName.replace('Service', '')} Module</span>
        <i className="fas fa-chevron-right text-xs text-text-secondary"></i>
        <span className="text-text-primary font-medium">{currentSelectedFunction}</span>
      </>
    );
  };

  return (
    <div className={styles.pageWrapper}>
      {/* 顶部导航栏 */}
      <header className="fixed top-0 left-0 right-0 bg-white border-b border-border-light h-16 z-50">
        <div className="flex items-center justify-between h-full px-6">
          {/* Logo和产品名称 */}
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center">
              <i className="fas fa-link text-white text-sm"></i>
            </div>
            <h1 className="text-xl font-semibold text-text-primary">商家b-api代码解析</h1>
          </div>
          
          {/* 全局搜索框 */}
          <div className="hidden md:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <input 
                type="text" 
                placeholder="搜索函数、模块..." 
                value={globalSearchQuery}
                onChange={(e) => handleSearchInputChange(e.target.value, 'global')}
                onFocus={() => handleSearchFocus(globalSearchQuery)}
                onBlur={handleSearchBlur}
                className={`w-full pl-10 pr-4 py-2 border border-border-light rounded-lg ${styles.searchInputFocus} text-sm`}
              />
              <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary text-sm"></i>
            </div>
          </div>
          
          {/* 用户操作区 */}
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => console.log('打开帮助页面')}
              className="p-2 text-text-secondary hover:text-text-primary hover:bg-bg-hover rounded-lg transition-colors"
            >
              <i className="fas fa-question-circle text-lg"></i>
            </button>
            <button 
              onClick={() => console.log('打开设置页面')}
              className="p-2 text-text-secondary hover:text-text-primary hover:bg-bg-hover rounded-lg transition-colors"
            >
              <i className="fas fa-cog text-lg"></i>
            </button>
          </div>
        </div>
      </header>

      {/* 主内容区域 */}
      <div className="pt-16">
         <Split
           className="split-row"
           sizes={[20, 60, 20]}    // 三栏比例
           minSize={[200, 400, 200]} // 最小宽度
           gutterSize={2}          // 分割线宽度
           style={{ height: 'calc(100vh - 64px)' }} // 确保容器有高度（64px = 头部高度）
         >
        {/* 左侧目录区 */}
        <aside className="bg-white border-r border-border-light h-full overflow-hidden"
        style={{ minWidth: 200 }}>
          <div className="flex flex-col h-full">
          {/* 目录搜索框 */}
          <div className="p-4 border-b border-border-light relative">
            <div className="relative">
              <input 
                type="text" 
                placeholder="搜索函数、模块..." 
                value={sidebarSearchQuery}
                onChange={(e) => handleSearchInputChange(e.target.value, 'sidebar')}
                onFocus={() => handleSearchFocus(sidebarSearchQuery)}
                onBlur={handleSearchBlur}
                className={`w-full pl-10 pr-4 py-2 border border-border-light rounded-lg ${styles.searchInputFocus} text-sm`}
              />
              <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary text-sm"></i>
            </div>
            
            {/* 搜索联想结果 */}
            {showSearchSuggestions && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-border-light rounded-lg shadow-card z-10">
                <div className="p-2">
                  <div className="px-3 py-2 text-sm text-text-secondary">搜索建议</div>
                  <div className="space-y-1">
                    {searchSuggestions.length === 0 ? (
                      <div className="px-3 py-2 text-sm text-text-secondary">无搜索结果</div>
                    ) : (
                      searchSuggestions.map(suggestion => (
                        <div 
                          key={suggestion.id}
                          className={`px-3 py-2 ${styles.menuItemHover} rounded cursor-pointer`}
                          onClick={() => selectFunctionFromSearch(suggestion.name)}
                        >
                          <i className="fas fa-code text-xs mr-2 text-text-secondary"></i>
                          <span className="text-sm">{suggestion.name}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* 目录树 */}
          <div className={`flex-1 overflow-y-auto ${styles.scrollbarMinimal}`}>
            <div className="p-4">
              {renderDirectoryTree()}
            </div>
          </div>
        </div>
        </aside>

{/* 中间Mermaid图展示区 */}
<main className="flex flex-col h-full overflow-hidden select-none">
  {/* 顶部控制栏 */}
  <div className="bg-white border-b border-border-light px-6 py-3 flex justify-between items-center">
    <nav className="text-sm text-text-secondary">
      {renderBreadcrumb && renderBreadcrumb()}
    </nav>
    <div className="flex items-center space-x-2">
      <button 
        onClick={() => setCurrentScale((s) => Math.max(s - 0.1, 0.1))}
        className="p-2 hover:bg-gray-100 rounded-lg"
        title="缩小"
      >
        <i className="fas fa-search-minus text-sm"></i>
      </button>
      <button 
        onClick={() => setCurrentScale(1)}
        className="p-2 hover:bg-gray-100 rounded-lg"
        title="重置缩放"
      >
        <i className="fas fa-home text-sm"></i>
      </button>
      <button 
        onClick={() => setCurrentScale((s) => Math.min(s + 0.1, 10))}
        className="p-2 hover:bg-gray-100 rounded-lg"
        title="放大"
      >
        <i className="fas fa-search-plus text-sm"></i>
      </button>
    </div>
  </div>

  {/* Mermaid 图区域 */}
  <div
    ref={containerRef}
    className="flex-1 overflow-auto relative bg-gray-50 cursor-grab active:cursor-grabbing"
    onWheel={(e) => {
      if (e.ctrlKey) {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -0.1 : 0.1;
        setCurrentScale((prev) => Math.min(Math.max(prev + delta, 0.1), 10));
      }
    }}
    onMouseDown={handleMouseDown}
    onMouseMove={handleMouseMove}
    onMouseUp={handleMouseUp}
    onMouseLeave={handleMouseUp}
  >
    <div
      ref={contentRef}
      className="inline-block transform origin-top-left transition-transform duration-100 ease-in-out"
      style={{
        transform: `scale(${currentScale})`,
        transformOrigin: "top left",
      }}
    >
      {currentSelectedFunction ? (
        <div
          ref={mermaidDiagramRef}
          dangerouslySetInnerHTML={{ __html: mermaidSvg || "" }}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-text-secondary">
          <div className="text-center">
            <i className="fas fa-project-diagram text-4xl mb-4 opacity-50"></i>
            <p className="text-lg font-medium mb-2">选择函数查看调用链</p>
            <p className="text-sm opacity-75">
              点击左侧目录中的函数或使用搜索功能
            </p>
          </div>
        </div>
      )}
    </div>
  </div>
</main>
  
{/* 右侧代码与解析区 */}
<aside className="bg-white border-l border-border-light h-full overflow-hidden">
  <Split
    className="split-col"
    sizes={[55, 45]}           // 初始比例：上 55% / 下 45%
    minSize={[120, 120]}       // 每块最小高度（px）
    gutterSize={2}
    direction="vertical"       // ✅ 加上这个，表示上下分割
    style={{ height: '100%' }} // 填满父容器高度
  >
    {/* 代码展示面板 */}
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between py-2 px-3 border-b border-border-light">
        <h3 className="text-xs font-medium text-text-primary">源代码</h3>
        <button 
          id="copy-code-btn"
          onClick={() => {
            const code = mockSourceCode[selectedFunctionInDiagram || ''] || '';
            copyToClipboard(code, 'copy-code-btn');
          }}
          className="p-1 text-text-secondary hover:text-text-primary hover:bg-bg-hover rounded transition-colors"
        >
          <i className="fas fa-copy text-xs"></i>
        </button>
      </div>
      <div className={`p-4 flex-1 overflow-auto ${styles.codePanel} ${styles.scrollbarMinimal}`}>
        {!selectedFunctionInDiagram ? (
          <div className="flex items-center justify-center h-full text-text-secondary">
            <div className="text-center">
              <i className="fas fa-code text-2xl mb-2 opacity-50"></i>
              <p className="text-sm">点击Mermaid图中的函数节点查看源代码</p>
            </div>
          </div>
        ) : (
          renderCodeContent()
        )}
      </div>
    </div>

    {/* LLM解析结果面板 */}
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between py-2 px-3 border-b border-border-light">
        <h3 className="text-xs font-medium text-text-primary">智能解析</h3>
        <button 
          id="copy-analysis-btn"
          onClick={() => {
            const analysis = mockLLMAnalysis[selectedFunctionInDiagram || ''] || '';
            const cleanAnalysis = analysis.replace(/<[^>]*>?/gm, '');
            copyToClipboard(cleanAnalysis, 'copy-analysis-btn');
          }}
          className="p-1 text-text-secondary hover:text-text-primary hover:bg-bg-hover rounded transition-colors"
        >
          <i className="fas fa-copy text-xs"></i>
        </button>
      </div>
      <div className="p-4 flex-1 overflow-auto bg-gray-50 border-t border-border-light rounded-b-lg">
        {!selectedFunctionInDiagram ? (
          <div className="flex items-center justify-center h-full text-text-secondary">
            <div className="text-center">
              <i className="fas fa-brain text-2xl mb-2 opacity-50"></i>
              <p className="text-sm">LLM将为选中的函数生成智能解析</p>
            </div>
          </div>
        ) : (
          renderAnalysisContent()
        )}
      </div>
    </div>
  </Split>
</aside>

      </Split>
    </div>

      {/* 移动端代码解析抽屉 */}
      {showCodeDrawer && (
        <div className={`fixed inset-0 ${styles.drawerOverlay} z-50`}>
          <div className={`absolute right-0 top-0 h-full w-96 bg-white shadow-card ${styles.drawerEnterActive}`}>
            <div className="flex items-center justify-between p-4 border-b border-border-light">
              <h3 className="text-lg font-medium text-text-primary">代码解析</h3>
              <button 
                onClick={() => setShowCodeDrawer(false)}
                className="p-2 text-text-secondary hover:text-text-primary hover:bg-bg-hover rounded-lg transition-colors"
              >
                <i className="fas fa-times text-lg"></i>
              </button>
            </div>
            <div className="flex-1 flex flex-col">
              {/* 移动端代码展示面板 */}
              <div className="border-b border-border-light">
                <div className="flex items-center justify-between p-4 border-b border-border-light">
                  <h4 className="text-sm font-medium text-text-primary">源代码</h4>
                  <button 
                    id="copy-code-drawer-btn"
                    onClick={() => {
                      const code = mockSourceCode[selectedFunctionInDiagram || ''] || '';
                      copyToClipboard(code, 'copy-code-drawer-btn');
                    }}
                    className="p-1 text-text-secondary hover:text-text-primary hover:bg-bg-hover rounded transition-colors"
                  >
                    <i className="fas fa-copy text-xs"></i>
                  </button>
                </div>
                <div className="p-4">
                  <div className={`${styles.codePanel} rounded-lg p-4 h-48 overflow-auto ${styles.scrollbarMinimal}`}>
                    {!selectedFunctionInDiagram ? (
                      <div className="flex items-center justify-center h-full text-text-secondary">
                        <div className="text-center">
                          <i className="fas fa-code text-xl mb-2 opacity-50"></i>
                          <p className="text-sm">点击Mermaid图中的函数节点查看源代码</p>
                        </div>
                      </div>
                    ) : (
                      renderCodeContent()
                    )}
                  </div>
                </div>
              </div>
              
              {/* 移动端LLM解析结果面板 */}
              <div className="flex-1">
                <div className="flex items-center justify-between p-4 border-b border-border-light">
                  <h4 className="text-sm font-medium text-text-primary">智能解析</h4>
                  <button 
                    id="copy-analysis-drawer-btn"
                    onClick={() => {
                      const analysis = mockLLMAnalysis[selectedFunctionInDiagram || ''] || '';
                      const cleanAnalysis = analysis.replace(/<[^>]*>?/gm, '');
                      copyToClipboard(cleanAnalysis, 'copy-analysis-drawer-btn');
                    }}
                    className="p-1 text-text-secondary hover:text-text-primary hover:bg-bg-hover rounded transition-colors"
                  >
                    <i className="fas fa-copy text-xs"></i>
                  </button>
                </div>
                <div className="p-4">
                  <div className={`bg-gray-50 border border-border-light rounded-lg p-4 h-48 overflow-auto ${styles.scrollbarMinimal}`}>
                    {!selectedFunctionInDiagram ? (
                      <div className="flex items-center justify-center h-full text-text-secondary">
                        <div className="text-center">
                          <i className="fas fa-brain text-xl mb-2 opacity-50"></i>
                          <p className="text-sm">LLM将为选中的函数生成智能解析</p>
                        </div>
                      </div>
                    ) : (
                      renderAnalysisContent()
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MainDashboard;

