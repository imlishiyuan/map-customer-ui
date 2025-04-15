# 打印arg参数的值
echo "可选环境：test（默认），dev，prod"

# 初始化变量
env="test"

# 循环遍历所有参数
for arg in "$@"
do
    case $arg in
        --env=*) # 查找以 --arg= 开头的参数
            env="${arg#*=}" # 提取等号后面的值
            shift # 移除已经处理的参数
            ;;
        *) # 其他参数
            shift # 继续处理下一个参数
            ;;
    esac
done

# 打印arg参数的值

# 检查环境变量ENV的值
if [ "$env" = "test" ]; then
    # 编译打包
    echo "当前环境为: $env"
elif [ "$env" = "prod" ]; then
    echo "当前环境为: $env"
elif [ "$env" = "dev" ]; then
    echo "当前环境为: $env"
else
    echo "环境变量env未设置或设置值无效，脚本将停止执行"
    exit 1
fi

echo "开始安装依赖"

npm i

echo "安装依赖完成，编译打包"

# 检查环境变量ENV的值
if [ "$env" = "test" ]; then
    # 编译打包
    npm run build-test
elif [ "$env" = "prod" ]; then
    npm run build-only
elif ["$env" = "dev"]; then
    echo "当前环境为: $env,脚本将停止执行"
else
    echo "环境变量env未设置或设置值无效，脚本将停止执行"
    exit 1
fi

echo "编译打包完成，构建镜像"
# 构建镜像
docker build -t body-joy-admin-ui .


echo "构建镜像完成"

if [ "$env" = "test" ]; then
    # 编译打包
    echo "停止旧服务"
    docker-compose down

    echo "启动服务"
    # 启动服务
    docker-compose up -d
elif [ "$env" = "prod" ]; then
    echo "停止旧服务"
    docker-compose -f docker-compose-prod.yaml down

    echo "启动服务"
    # 启动服务
    docker-compose -f docker-compose-prod.yaml up -d
elif [ "$env" = "dev" ]; then
    echo "当前环境为: $env"
else
    echo "环境变量env未设置或设置值无效，脚本将停止执行"
    exit 1
fi


echo "启动服务完成"

docker container ls


