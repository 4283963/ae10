#!/bin/bash

echo "=========================================="
echo "  宝石折射率物理模拟器 - 启动脚本"
echo "=========================================="
echo ""

MISSING_DEPS=0

check_dependency() {
    if ! command -v $1 &> /dev/null; then
        echo "❌ 错误: 未找到 $1 命令"
        MISSING_DEPS=1
    else
        echo "✅ $1 已安装"
    fi
}

echo "检查依赖..."
check_dependency "java"
check_dependency "mvn"

if [ $MISSING_DEPS -eq 1 ]; then
    echo ""
    echo "请先安装缺失的依赖后重试"
    exit 1
fi

JAVA_VERSION=$(java -version 2>&1 | head -1 | cut -d'"' -f2 | cut -d'_' -f1)
echo "Java 版本: $JAVA_VERSION"

echo ""
echo "启动 Spring Boot 后端..."
cd backend

if [ -f "mvnw" ]; then
    ./mvnw spring-boot:run &
else
    mvn spring-boot:run &
fi

BACKEND_PID=$!
echo "后端进程 ID: $BACKEND_PID"

sleep 10

echo ""
echo "启动前端服务器..."
cd ../frontend

if command -v npx &> /dev/null; then
    npx http-server -p 3000 &
elif command -v python3 &> /dev/null; then
    python3 -m http.server 3000 &
elif command -v python &> /dev/null; then
    python -m http.server 3000 &
else
    echo "❌ 无法启动前端服务器，请手动启动"
    echo "   推荐命令: npx http-server -p 3000"
fi

echo ""
echo "=========================================="
echo "  服务已启动!"
echo "=========================================="
echo "后端 API: http://localhost:8080"
echo "前端界面: http://localhost:3000"
echo ""
echo "按 Ctrl+C 停止所有服务"
echo "=========================================="

trap "kill $BACKEND_PID 2>/dev/null; exit" INT TERM

wait
