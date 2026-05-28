# 宝石折射率物理模拟器 (Gem Refraction Physics Simulator)

一个用于教学的交互式宝石折射率物理模拟器，帮助学生理解光学原理和各种彩色宝石的物理特性。

## 项目结构

```
ae10/
├── backend/                 # Spring Boot 后端
│   ├── pom.xml             # Maven 配置
│   └── src/main/
│       ├── java/com/gemlab/
│       │   ├── GemLabApplication.java      # 应用入口
│       │   ├── config/
│       │   │   └── CorsConfig.java         # CORS 配置
│       │   ├── controller/
│       │   │   └── GemController.java      # REST API 控制器
│       │   ├── dto/
│       │   │   ├── RefractionRequest.java  # 请求 DTO
│       │   │   └── RefractionResponse.java # 响应 DTO
│       │   ├── model/
│       │   │   ├── Gem.java                # 宝石模型
│       │   │   └── GemType.java            # 宝石类型枚举
│       │   └── service/
│       │       └── PhysicsService.java     # 物理计算服务
│       └── resources/
│           └── application.yml             # 应用配置
│
└── frontend/                # Three.js 前端
    ├── index.html           # 主页面
    └── src/
        ├── css/
        │   └── style.css    # 样式文件
        └── js/
            ├── GemScene.js      # 3D 场景管理
            ├── LightRay.js      # 光线渲染
            ├── ControlPanel.js  # 控制面板
            └── main.js          # 应用入口
```

## 功能特性

### 后端 (Spring Boot)
- **宝石数据管理**: 内置15种常见宝石的物理常数
  - 红宝石、蓝宝石、祖母绿、钻石、紫水晶等
  - 包含折射率范围、色散值、比重、晶系等信息

- **物理计算引擎**: 基于真实物理公式
  - **斯涅尔定律** (Snell's Law): 计算折射角度
  - **柯西色散公式**: 模拟不同波长光的折射率变化
  - **全反射判定**: 自动检测临界角条件

- **REST API**:
  - `GET /api/gems/types` - 获取所有宝石类型
  - `POST /api/gems/calculate` - 计算折射数据
  - `GET /api/gems/types/{type}` - 获取宝石详情

### 前端 (Three.js)
- **3D 宝石渲染**: 使用 MeshPhysicalMaterial 实现真实感材质
- **光线路径可视化**: 实时显示入射光、折射光、出射光
- **光谱分析**: 启用色散时显示彩虹光谱
- **交互控制**:
  - 入射角滑块 (0°-89°)
  - 波长调节 (380nm-780nm)
  - 色散开关
  - 视角控制 (旋转/缩放)

## 支持的宝石

| 宝石 | 折射率 | 色散值 | 晶系 |
|------|--------|--------|------|
| 红宝石 | 1.766 | 0.008 | 三方晶系 |
| 蓝宝石 | 1.766 | 0.008 | 三方晶系 |
| 祖母绿 | 1.567 | 0.006 | 六方晶系 |
| 钻石 | 2.417 | 0.044 | 立方晶系 |
| 紫水晶 | 1.549 | 0.009 | 六方晶系 |
| 海蓝宝石 | 1.573 | 0.007 | 六方晶系 |
| ... | ... | ... | ... |

## 快速开始

### 1. 启动后端

```bash
cd backend
./mvnw spring-boot:run
# 或者
mvn spring-boot:run
```

后端将在 `http://localhost:8080` 运行

### 2. 启动前端

```bash
cd frontend
npx http-server -p 3000
# 或者使用 Python
python -m http.server 3000
```

访问 `http://localhost:3000`

### 3. 测试 API

```bash
# 获取所有宝石类型
curl http://localhost:8080/api/gems/types

# 计算折射
curl -X POST http://localhost:8080/api/gems/calculate \
  -H "Content-Type: application/json" \
  -d '{
    "gemType": "DIAMOND",
    "incidentAngleDeg": 45,
    "wavelengthNm": 589.3,
    "useDispersion": false
  }'
```

## 物理原理

### 斯涅尔定律 (Snell's Law)

$$n_1 \sin(\theta_1) = n_2 \sin(\theta_2)$$

- $n_1$: 第一种介质的折射率 (空气 = 1.0)
- $n_2$: 第二种介质的折射率 (宝石)
- $\theta_1$: 入射角
- $\theta_2$: 折射角

### 柯西色散公式

$$n(\lambda) = A + \frac{B}{\lambda^2}$$

其中 A 和 B 是宝石的柯西常数，$\lambda$ 是光波长。

### 临界角与全反射

当入射角大于临界角时，发生全内反射:

$$\theta_c = \arcsin\left(\frac{n_1}{n_2}\right)$$

## 技术栈

- **后端**: Spring Boot 3.2, Java 17, Maven
- **前端**: Three.js r128, HTML5, CSS3
- **物理引擎**: 自研 (基于标准光学公式)

## 教学建议

1. **入门阶段**: 演示不同宝石的折射率差异
2. **进阶阶段**: 启用色散观察光谱分离
3. **高级阶段**: 调整入射角观察全反射现象
4. **对比实验**: 钻石 vs 玻璃的色散对比

## 许可证

MIT License
